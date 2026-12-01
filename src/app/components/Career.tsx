import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Briefcase, MapPin, Building, Users, TrendingUp, ExternalLink } from "lucide-react";
import { Link } from "react-router";

export function Career() {
  // Mock job data with connection opportunities
  const jobs = [
    {
      id: 1,
      title: "Marketing Coordinator",
      company: "Nike",
      location: "Portland, OR",
      type: "Full-time",
      alumni: 3,
      description: "Join our marketing team to create campaigns for our athletic division.",
    },
    {
      id: 2,
      title: "Sports Analytics Intern",
      company: "ESPN",
      location: "Bristol, CT",
      type: "Internship",
      alumni: 5,
      description: "Work with our analytics team on sports performance data.",
    },
    {
      id: 3,
      title: "Business Development Associate",
      company: "Gatorade",
      location: "Chicago, IL",
      type: "Full-time",
      alumni: 2,
      description: "Drive partnerships and sponsorships in the sports industry.",
    },
  ];

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-primary" />
            Career Opportunities
          </h1>
          <p className="text-lg text-muted">
            Discover jobs and connect with alumni who work there
          </p>
        </div>

        {/* Career Resources Card */}
        <Card className="bg-gradient-to-br from-primary/20 to-peer/10 border-primary mb-8">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Resume & Interview Help
            </CardTitle>
            <CardDescription className="text-primary">
              Get feedback from mentors with real-world experience
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Link to="/connect">
                <Button className="bg-primary hover:bg-primary/90">
                  <Users className="w-4 h-4 mr-2" />
                  Find Career Mentors
                </Button>
              </Link>
              <Button variant="outline" className="border-border text-foreground/80 hover:bg-card-raised">
                Upload Resume
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Job Listings */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground mb-4">Available Positions</h2>
          
          {jobs.map((job) => (
            <Card key={job.id} className="bg-card border-border hover:border-primary transition-colors">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-foreground mb-2">{job.title}</h3>
                        <div className="flex items-center gap-2 text-muted mb-2">
                          <Building className="w-4 h-4" />
                          <span className="text-lg">{job.company}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {job.location}
                          </div>
                          <Badge variant="secondary" className="bg-card-raised text-foreground/80">
                            {job.type}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <p className="text-muted mb-4">{job.description}</p>

                    {/* Alumni Connection */}
                    <div className="bg-primary/20 border border-primary/30 rounded-lg p-3 mb-4">
                      <div className="flex items-center gap-2 text-primary">
                        <Users className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          {job.alumni} alumni from your network work here
                        </span>
                      </div>
                      <p className="text-xs text-primary mt-1">
                        Connect with them to learn more about the role and company culture
                      </p>
                    </div>

                    <div className="flex gap-3 flex-wrap">
                      <Button className="bg-primary hover:bg-primary/90">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Apply Now
                      </Button>
                      <Link to="/connect">
                        <Button variant="outline" className="border-border text-foreground/80 hover:bg-card-raised">
                          <Users className="w-4 h-4 mr-2" />
                          Talk to Alumni
                        </Button>
                      </Link>
                      <Button variant="outline" className="border-border text-foreground/80 hover:bg-card-raised">
                        Save Job
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
