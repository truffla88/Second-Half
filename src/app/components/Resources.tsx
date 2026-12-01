import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Search, BookOpen, FileText, Video, Podcast, ExternalLink, TrendingUp, Award, Heart, Calendar, Clock } from "lucide-react";

interface Resource {
  id: string;
  title: string;
  description: string;
  category: "article" | "blog" | "video" | "podcast" | "guide";
  tags: string[];
  author?: string;
  date: string;
  readTime?: string;
  url: string;
  featured?: boolean;
}

const SAMPLE_RESOURCES: Resource[] = [
  {
    id: "1",
    title: "Navigating Life After Sports: A Comprehensive Guide",
    description: "Learn how to successfully transition from student-athlete to professional career with insights from former athletes who've made the jump.",
    category: "guide",
    tags: ["Career Transition", "Life After Sports", "Professional Development"],
    author: "Marcus Johnson",
    date: "2024-04-15",
    readTime: "12 min",
    url: "#",
    featured: true
  },
  {
    id: "2",
    title: "Mental Health Resources for Student-Athletes",
    description: "Understanding the unique mental health challenges faced by student-athletes and where to find support.",
    category: "article",
    tags: ["Mental Health", "Wellness", "Support"],
    author: "Dr. Sarah Chen",
    date: "2024-04-10",
    readTime: "8 min",
    url: "#",
    featured: true
  },
  {
    id: "3",
    title: "Building Your Professional Network as a Student-Athlete",
    description: "Practical strategies for leveraging your athletic experience to build meaningful professional connections.",
    category: "blog",
    tags: ["Networking", "Career Planning", "Professional Skills"],
    author: "Jennifer Williams",
    date: "2024-04-05",
    readTime: "10 min",
    url: "#"
  },
  {
    id: "4",
    title: "From the Court to Corporate: Success Stories",
    description: "Inspiring stories from former student-athletes who transitioned into successful business careers.",
    category: "video",
    tags: ["Career Stories", "Inspiration", "Business"],
    author: "Second Half Team",
    date: "2024-03-28",
    readTime: "25 min",
    url: "#"
  },
  {
    id: "5",
    title: "The Student-Athlete Experience Podcast",
    description: "Weekly conversations with current and former student-athletes about balancing academics, athletics, and life.",
    category: "podcast",
    tags: ["Podcast", "Student Life", "Balance"],
    author: "Alex Martinez",
    date: "2024-04-20",
    readTime: "45 min",
    url: "#",
    featured: true
  },
  {
    id: "6",
    title: "Resume Building for Student-Athletes",
    description: "How to translate your athletic achievements and skills into compelling resume content for employers.",
    category: "guide",
    tags: ["Resume", "Job Search", "Professional Development"],
    author: "Career Services",
    date: "2024-04-01",
    readTime: "15 min",
    url: "#"
  },
  {
    id: "7",
    title: "Managing Academic and Athletic Commitments",
    description: "Time management strategies and study tips specifically designed for busy student-athletes.",
    category: "article",
    tags: ["Time Management", "Academic Success", "Balance"],
    author: "Prof. Michael Roberts",
    date: "2024-03-25",
    readTime: "7 min",
    url: "#"
  },
  {
    id: "8",
    title: "Internship Opportunities for Student-Athletes",
    description: "A curated list of companies and programs actively recruiting student-athletes for internships.",
    category: "blog",
    tags: ["Internships", "Career Opportunities", "Recruitment"],
    author: "Career Development",
    date: "2024-04-18",
    readTime: "6 min",
    url: "#"
  }
];

export function Resources() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [savedResources, setSavedResources] = useState<string[]>([]);

  const handleSaveResource = (resourceId: string) => {
    if (savedResources.includes(resourceId)) {
      setSavedResources(savedResources.filter(id => id !== resourceId));
    } else {
      setSavedResources([...savedResources, resourceId]);
    }
  };

  const filteredResources = SAMPLE_RESOURCES.filter((resource) => {
    const matchesSearch = searchTerm === "" || 
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const featuredResources = SAMPLE_RESOURCES.filter(r => r.featured);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "article": return <FileText className="w-4 h-4" />;
      case "blog": return <BookOpen className="w-4 h-4" />;
      case "video": return <Video className="w-4 h-4" />;
      case "podcast": return <Podcast className="w-4 h-4" />;
      case "guide": return <Award className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-primary" />
            Resources
          </h1>
          <p className="text-lg text-muted">
            Articles, guides, and tools to help you succeed as a student-athlete
          </p>
        </div>

        {/* Featured Resources */}
        {featuredResources.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-primary" />
              Featured Resources
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredResources.map((resource) => (
                <Card key={resource.id} className="bg-gradient-to-br from-primary/15 to-peer/15 border-primary/50 hover:border-primary transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge variant="outline" className="border-primary text-primary">
                        {getCategoryIcon(resource.category)}
                        <span className="ml-1 capitalize">{resource.category}</span>
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={savedResources.includes(resource.id) ? "text-pink-400" : "text-muted"}
                        onClick={() => handleSaveResource(resource.id)}
                      >
                        <Heart className={`w-4 h-4 ${savedResources.includes(resource.id) ? 'fill-current' : ''}`} />
                      </Button>
                    </div>
                    <CardTitle className="text-lg text-foreground">{resource.title}</CardTitle>
                    <CardDescription className="text-muted">
                      {resource.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-muted mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(resource.date).toLocaleDateString()}</span>
                      </div>
                      {resource.readTime && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          <span>{resource.readTime}</span>
                        </div>
                      )}
                    </div>
                    <Button className="w-full bg-primary hover:bg-primary/90">
                      <span>Read More</span>
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
                <Input
                  placeholder="Search resources by title, topic, or tag..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-card-raised border-border text-foreground placeholder:text-muted"
                />
              </div>
              <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full md:w-auto">
                <TabsList className="bg-card-raised grid grid-cols-3 md:grid-cols-6">
                  <TabsTrigger value="all" className="text-xs md:text-sm">All</TabsTrigger>
                  <TabsTrigger value="article" className="text-xs md:text-sm">Articles</TabsTrigger>
                  <TabsTrigger value="blog" className="text-xs md:text-sm">Blogs</TabsTrigger>
                  <TabsTrigger value="video" className="text-xs md:text-sm">Videos</TabsTrigger>
                  <TabsTrigger value="podcast" className="text-xs md:text-sm">Podcasts</TabsTrigger>
                  <TabsTrigger value="guide" className="text-xs md:text-sm">Guides</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardContent>
        </Card>

        {/* Resource List */}
        <div className="space-y-4">
          {filteredResources.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12 text-center">
                <BookOpen className="w-12 h-12 text-muted mx-auto mb-4" />
                <p className="text-muted text-lg">No resources found</p>
                <p className="text-muted text-sm mt-2">
                  Try adjusting your search or filters
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredResources.map((resource) => (
              <Card key={resource.id} className="bg-card border-border hover:border-primary transition-all">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="border-border text-foreground/80">
                              {getCategoryIcon(resource.category)}
                              <span className="ml-1 capitalize">{resource.category}</span>
                            </Badge>
                            {resource.author && (
                              <span className="text-sm text-muted">by {resource.author}</span>
                            )}
                          </div>
                          <h3 className="text-xl font-bold text-foreground mb-2">{resource.title}</h3>
                          <p className="text-muted mb-3">{resource.description}</p>
                          
                          <div className="flex flex-wrap gap-2 mb-3">
                            {resource.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="bg-card-raised text-foreground/80 text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="flex items-center gap-4 text-sm text-muted">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3 h-3" />
                              <span>{new Date(resource.date).toLocaleDateString()}</span>
                            </div>
                            {resource.readTime && (
                              <div className="flex items-center gap-2">
                                <Clock className="w-3 h-3" />
                                <span>{resource.readTime}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-row md:flex-col gap-2">
                      <Button className="bg-primary hover:bg-primary/90 flex-1 md:flex-initial">
                        <span>Read</span>
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                      <Button
                        variant="outline"
                        className={`border-border hover:bg-card-raised flex-1 md:flex-initial ${
                          savedResources.includes(resource.id) ? 'text-pink-400 border-pink-600' : 'text-foreground/80'
                        }`}
                        onClick={() => handleSaveResource(resource.id)}
                      >
                        <Heart className={`w-4 h-4 ${savedResources.includes(resource.id) ? 'fill-current' : ''}`} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}