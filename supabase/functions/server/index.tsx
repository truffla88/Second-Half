import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// ---- Access rules ----------------------------------------------------------

/** Students must sign up with an NC State email. Mentors (alumni, employers) can use any email. */
const STUDENT_EMAIL_DOMAIN = "ncsu.edu";
const STUDENT_USER_TYPES = ["Student-Athlete"];

/** Who gives support and who gets it. Alumni are former student-athletes who mentor. Keep in sync with
 *  MENTOR_TYPES in src/app/components/cards/liveCards.ts. */
const MENTOR_TYPES = ["Alumnus/a", "Faculty/Staff", "Employer", "Sector Ambassador"];
const MENTEE_TYPES = ["Student-Athlete", "Prospect", "Parent/Guardian"];

const isNcsuEmail = (email?: string | null) =>
  !!email && email.trim().toLowerCase().endsWith(`@${STUDENT_EMAIL_DOMAIN}`);

/** What other users may see about someone: everything except private contact info. */
// deno-lint-ignore no-explicit-any
const publicProfile = (profile: any) => {
  if (!profile) return profile;
  const { email: _email, ...rest } = profile;
  return rest;
};

/** The signed-in user for this request, or null. */
// deno-lint-ignore no-explicit-any
async function getRequestUser(c: any) {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  if (!accessToken) return null;
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  return error ? null : user;
}

// Enable logger
app.use('*', logger(console.log));

/**
 * Records that `userId` reached out to `peerId`. Connections are one-way lists, and each one is dated
 * in `connectionDates:{userId}` so we can tell when two people became mutual.
 */
async function ensureConnection(userId: string, peerId: string) {
  const connections: string[] = (await kv.get(`connections:${userId}`)) || [];
  if (!connections.includes(peerId)) {
    connections.push(peerId);
    await kv.set(`connections:${userId}`, connections);
  }
  const dates: Record<string, string> = (await kv.get(`connectionDates:${userId}`)) || {};
  if (!dates[peerId]) {
    dates[peerId] = new Date().toISOString();
    await kv.set(`connectionDates:${userId}`, dates);
  }
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Mutual connections made in the last 7 days: both people reached out (a reply counts), so one-sided requests don't.
app.get("/make-server-6f9abc70/connections/weekly", async (c) => {
  try {
    const user = await getRequestUser(c);
    if (!user?.id) return c.json({ error: 'Unauthorized' }, 401);

    const mine: string[] = (await kv.get(`connections:${user.id}`)) || [];
    const myDates: Record<string, string> = (await kv.get(`connectionDates:${user.id}`)) || {};
    let count = 0;
    for (const peerId of mine) {
      const theirs: string[] = (await kv.get(`connections:${peerId}`)) || [];
      if (!theirs.includes(user.id)) continue;
      const theirDates: Record<string, string> = (await kv.get(`connectionDates:${peerId}`)) || {};
      const became = Math.max(Date.parse(myDates[peerId] ?? '') || 0, Date.parse(theirDates[user.id] ?? '') || 0);
      if (Date.now() - became < WEEK_MS) count++;
    }
    return c.json({ count });
  } catch (error) {
    console.log(`Weekly connections error: ${error}`);
    return c.json({ error: 'Server error' }, 500);
  }
});

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-6f9abc70/health", (c) => {
  return c.json({ status: "ok" });
});

// Sign up endpoint
app.post("/make-server-6f9abc70/signup", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { email, password, name, role } = await c.req.json();

    if (!email || !password || !name || !role) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    if (role === 'student' && !isNcsuEmail(email)) {
      return c.json({ error: 'Students need to sign up with their @ncsu.edu email.' }, 403);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Sign up error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.log(`Sign up exception: ${error}`);
    return c.json({ error: 'Server error during signup' }, 500);
  }
});

// Save user profile endpoint
app.post("/make-server-6f9abc70/profile", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const profileData = await c.req.json();

    if (STUDENT_USER_TYPES.includes(profileData.userType) && !isNcsuEmail(user.email)) {
      return c.json({ error: 'Student-athlete profiles need an @ncsu.edu account.' }, 403);
    }

    // Store profile in KV store. id and email always come from the signed-in account.
    await kv.set(`profile:${user.id}`, {
      ...profileData,
      id: user.id,
      email: user.email,
      updatedAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
    });

    return c.json({ success: true });
  } catch (error) {
    console.log(`Profile save error: ${error}`);
    return c.json({ error: 'Server error saving profile' }, 500);
  }
});

// Get user profile endpoint
app.get("/make-server-6f9abc70/profile/:userId", async (c) => {
  try {
    const userId = c.req.param('userId');
    const profile = await kv.get(`profile:${userId}`);

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    const requester = await getRequestUser(c);
    return c.json({ profile: requester?.id === userId ? profile : publicProfile(profile) });
  } catch (error) {
    console.log(`Profile fetch error: ${error}`);
    return c.json({ error: 'Server error fetching profile' }, 500);
  }
});

// Search users endpoint
app.post("/make-server-6f9abc70/search", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { searchTerm, filterSport, filterExpertise } = await c.req.json();

    // Get current user's profile to determine what they can search for
    const currentUserProfile = await kv.get(`profile:${user.id}`);

    // Get all profiles
    const allProfiles = await kv.getByPrefix('profile:');

    // Determine if current user is a mentor
    const isMentor = currentUserProfile && MENTOR_TYPES.includes(currentUserProfile.userType);

    // Filter profiles based on user type
    let filteredProfiles = allProfiles.filter(profile => {
      // Don't show current user
      if (profile.id === user.id) return false;

      // If user is a mentor, show mentees; otherwise show mentors
      if (isMentor) {
        return MENTEE_TYPES.includes(profile.userType);
      } else {
        return MENTOR_TYPES.includes(profile.userType);
      }
    });

    // Apply search term filter
    if (searchTerm && searchTerm.trim() !== '') {
      const lowerSearchTerm = searchTerm.toLowerCase();
      filteredProfiles = filteredProfiles.filter(profile => 
        profile.name?.toLowerCase().includes(lowerSearchTerm) ||
        profile.sport?.toLowerCase().includes(lowerSearchTerm) ||
        profile.university?.toLowerCase().includes(lowerSearchTerm) ||
        profile.sector?.toLowerCase().includes(lowerSearchTerm) ||
        profile.major?.toLowerCase().includes(lowerSearchTerm)
      );
    }

    // Apply sport filter
    if (filterSport && filterSport !== 'all') {
      filteredProfiles = filteredProfiles.filter(profile => profile.sport === filterSport);
    }

    // Apply expertise filter
    if (filterExpertise && filterExpertise !== 'all') {
      filteredProfiles = filteredProfiles.filter(profile => 
        profile.expertise?.includes(filterExpertise)
      );
    }

    return c.json({ results: filteredProfiles.map(publicProfile) });
  } catch (error) {
    console.log(`Search error: ${error}`);
    return c.json({ error: 'Server error during search' }, 500);
  }
});

// Smart suggestions endpoint
app.get("/make-server-6f9abc70/suggestions", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get current user's profile
    const currentUserProfile = await kv.get(`profile:${user.id}`);
    
    if (!currentUserProfile) {
      return c.json({ suggestions: [] });
    }

    // Get all profiles
    const allProfiles = await kv.getByPrefix('profile:');

    // Determine if current user is a mentor
    const isMentor = MENTOR_TYPES.includes(currentUserProfile.userType);

    // Filter to get appropriate profiles
    let eligibleProfiles = allProfiles.filter(profile => {
      if (profile.id === user.id) return false;
      
      if (isMentor) {
        return MENTEE_TYPES.includes(profile.userType);
      } else {
        return MENTOR_TYPES.includes(profile.userType);
      }
    });

    // Scoring happens in the app (src/app/components/connect/scoreMatch.ts) so there is one set of
    // rules. Here we only return the real profiles this member could be matched with.
    return c.json({ suggestions: eligibleProfiles.map(publicProfile) });
  } catch (error) {
    console.log(`Suggestions error: ${error}`);
    return c.json({ error: 'Server error fetching suggestions' }, 500);
  }
});

// Connect with user endpoint
app.post("/make-server-6f9abc70/connect", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { targetUserId } = await c.req.json();

    await ensureConnection(user.id, targetUserId);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Connect error: ${error}`);
    return c.json({ error: 'Server error connecting with user' }, 500);
  }
});

// Save user for later endpoint
app.post("/make-server-6f9abc70/save", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { targetUserId } = await c.req.json();

    // Get saved users
    const saved = await kv.get(`saved:${user.id}`) || [];
    
    // Toggle save
    const index = saved.indexOf(targetUserId);
    if (index > -1) {
      saved.splice(index, 1); // Unsave
    } else {
      saved.push(targetUserId); // Save
    }
    
    await kv.set(`saved:${user.id}`, saved);

    return c.json({ success: true, saved: index === -1 });
  } catch (error) {
    console.log(`Save error: ${error}`);
    return c.json({ error: 'Server error saving user' }, 500);
  }
});

// Get user connections endpoint
app.get("/make-server-6f9abc70/connections", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get connections list
    const connectionIds = await kv.get(`connections:${user.id}`) || [];
    
    // Get profiles for all connections
    const connections = await Promise.all(
      connectionIds.map(id => kv.get(`profile:${id}`))
    );

    return c.json({ connections: connections.filter(Boolean).map(publicProfile) });
  } catch (error) {
    console.log(`Get connections error: ${error}`);
    return c.json({ error: 'Server error fetching connections' }, 500);
  }
});

// Get saved users endpoint
app.get("/make-server-6f9abc70/saved", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get saved users list
    const savedIds = await kv.get(`saved:${user.id}`) || [];
    
    // Get profiles for all saved users
    const saved = await Promise.all(
      savedIds.map(id => kv.get(`profile:${id}`))
    );

    return c.json({ saved: saved.filter(Boolean).map(publicProfile) });
  } catch (error) {
    console.log(`Get saved error: ${error}`);
    return c.json({ error: 'Server error fetching saved users' }, 500);
  }
});

// Get activity notifications endpoint
app.get("/make-server-6f9abc70/notifications", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get notifications for user
    const notifications = await kv.get(`notifications:${user.id}`) || [];

    return c.json({ notifications });
  } catch (error) {
    console.log(`Get notifications error: ${error}`);
    return c.json({ error: 'Server error fetching notifications' }, 500);
  }
});

// Join a circle endpoint
app.post("/make-server-6f9abc70/circles/join", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { circleId } = await c.req.json();

    // Get user's circles
    const userCircles = await kv.get(`user_circles:${user.id}`) || [];
    
    // Add circle if not already joined
    if (!userCircles.includes(circleId)) {
      userCircles.push(circleId);
      await kv.set(`user_circles:${user.id}`, userCircles);

      // Add user to circle members
      const circleMembers = await kv.get(`circle_members:${circleId}`) || [];
      if (!circleMembers.includes(user.id)) {
        circleMembers.push(user.id);
        await kv.set(`circle_members:${circleId}`, circleMembers);
      }
    }

    return c.json({ success: true });
  } catch (error) {
    console.log(`Join circle error: ${error}`);
    return c.json({ error: 'Server error joining circle' }, 500);
  }
});

// Get user circles endpoint
app.get("/make-server-6f9abc70/circles", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get user's circles
    const userCircleIds = await kv.get(`user_circles:${user.id}`) || [];
    
    // Predefined circles with metadata
    const allCircles = [
      { id: 'career-planning', name: 'Career Planning', description: 'Connect with peers planning their post-grad careers', category: 'career', members: 0 },
      { id: 'mental-wellness', name: 'Mental Wellness', description: 'Support network for mental health and balance', category: 'wellness', members: 0 },
      { id: 'tech-careers', name: 'Tech Careers', description: 'Students pursuing careers in technology', category: 'career', members: 0 },
      { id: 'basketball-network', name: 'Basketball Network', description: 'Connect with basketball players across schools', category: 'sport', members: 0 },
      { id: 'business-majors', name: 'Business Majors', description: 'Business students networking and sharing opportunities', category: 'academic', members: 0 },
      { id: 'study-buddies', name: 'Study Buddies', description: 'Find accountability partners for studying', category: 'academic', members: 0 },
      { id: 'internship-hunters', name: 'Internship Hunters', description: 'Share internship opportunities and tips', category: 'career', members: 0 },
      { id: 'transfer-students', name: 'Transfer Students', description: 'Support network for transfer student-athletes', category: 'support', members: 0 },
    ];

    // Get member counts for each circle
    for (const circle of allCircles) {
      const members = await kv.get(`circle_members:${circle.id}`) || [];
      circle.members = members.length;
    }

    return c.json({ 
      circles: allCircles,
      userCircles: userCircleIds 
    });
  } catch (error) {
    console.log(`Get circles error: ${error}`);
    return c.json({ error: 'Server error fetching circles' }, 500);
  }
});

// Update online status endpoint
app.post("/make-server-6f9abc70/online-status", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { isOnline } = await c.req.json();

    // Get current profile
    const profile = await kv.get(`profile:${user.id}`);
    
    if (profile) {
      // Update online status
      await kv.set(`profile:${user.id}`, {
        ...profile,
        isOnline,
        lastActive: new Date().toISOString(),
      });
    }

    return c.json({ success: true, isOnline });
  } catch (error) {
    console.log(`Update online status error: ${error}`);
    return c.json({ error: 'Server error updating online status' }, 500);
  }
});

// ---- Messages ----
// Each user has one `inbox:{id}` record: { [peerId]: { stub?, messages, unread } }.
// A sent message is written to both people's inboxes. Sample people (ids starting
// with "sample-") aren't accounts, so only the sender's side is stored, with a stub profile.

const MAX_MESSAGE_LENGTH = 1000;

// deno-lint-ignore no-explicit-any
type Inbox = Record<string, { stub?: any; messages: any[]; unread: number }>;

app.get("/make-server-6f9abc70/messages", async (c) => {
  try {
    const user = await getRequestUser(c);
    if (!user?.id) return c.json({ error: 'Unauthorized' }, 401);

    const inbox: Inbox = (await kv.get(`inbox:${user.id}`)) || {};
    const conversations = [];
    for (const [peerId, convo] of Object.entries(inbox)) {
      const real = await kv.get(`profile:${peerId}`);
      const peer = real ? publicProfile(real) : convo.stub ? { id: peerId, ...convo.stub } : null;
      if (!peer || convo.messages.length === 0) continue;
      conversations.push({ peer, messages: convo.messages, unread: convo.unread || 0 });
    }
    conversations.sort((a, b) =>
      b.messages[b.messages.length - 1].at.localeCompare(a.messages[a.messages.length - 1].at));
    return c.json({ conversations });
  } catch (error) {
    console.log(`Get messages error: ${error}`);
    return c.json({ error: 'Server error fetching messages' }, 500);
  }
});

app.post("/make-server-6f9abc70/messages", async (c) => {
  try {
    const user = await getRequestUser(c);
    if (!user?.id) return c.json({ error: 'Unauthorized' }, 401);

    const { toUserId, text, recipient, meetingMinutes } = await c.req.json();
    const body = typeof text === 'string' ? text.trim() : '';
    if (!toUserId || toUserId === user.id) return c.json({ error: 'Invalid recipient' }, 400);
    if (!body || body.length > MAX_MESSAGE_LENGTH + 100) return c.json({ error: 'Invalid message' }, 400);

    const sample = String(toUserId).startsWith('sample-');
    const target = sample ? null : await kv.get(`profile:${toUserId}`);
    if (!sample && !target) return c.json({ error: 'Recipient not found' }, 404);

    const message = {
      id: crypto.randomUUID(),
      from: user.id,
      to: toUserId,
      text: body,
      at: new Date().toISOString(),
      ...(Number.isFinite(meetingMinutes) ? { meetingMinutes } : {}),
    };

    const mine: Inbox = (await kv.get(`inbox:${user.id}`)) || {};
    const mineConvo = mine[toUserId] || { messages: [], unread: 0 };
    mineConvo.messages.push(message);
    if (sample && recipient) {
      const { name, userType, photo, sport, sector, company } = recipient;
      mineConvo.stub = { name, userType, photo, sport, sector, company };
    }
    mine[toUserId] = mineConvo;
    await kv.set(`inbox:${user.id}`, mine);

    if (!sample) {
      // Writing back to someone counts as reaching out, so a reply makes the connection mutual.
      await ensureConnection(user.id, toUserId);
      const theirs: Inbox = (await kv.get(`inbox:${toUserId}`)) || {};
      const theirConvo = theirs[user.id] || { messages: [], unread: 0 };
      theirConvo.messages.push(message);
      theirConvo.unread = (theirConvo.unread || 0) + 1;
      theirs[user.id] = theirConvo;
      await kv.set(`inbox:${toUserId}`, theirs);
    }

    return c.json({ success: true, message });
  } catch (error) {
    console.log(`Send message error: ${error}`);
    return c.json({ error: 'Server error sending message' }, 500);
  }
});

app.post("/make-server-6f9abc70/messages/read", async (c) => {
  try {
    const user = await getRequestUser(c);
    if (!user?.id) return c.json({ error: 'Unauthorized' }, 401);

    const { withUserId } = await c.req.json();
    const inbox: Inbox = (await kv.get(`inbox:${user.id}`)) || {};
    if (inbox[withUserId] && inbox[withUserId].unread) {
      inbox[withUserId].unread = 0;
      await kv.set(`inbox:${user.id}`, inbox);
    }
    return c.json({ success: true });
  } catch (error) {
    console.log(`Mark read error: ${error}`);
    return c.json({ error: 'Server error' }, 500);
  }
});

Deno.serve(app.fetch);