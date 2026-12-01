import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Target, Heart, Lightbulb } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function About() {
  return (
    <div className="bg-gray-950">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            About Second Half
          </h1>
          <p className="text-xl text-blue-100">
            Empowering student-athletes through meaningful mentorship connections
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 px-4 bg-gray-950">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">
                Our Mission
              </h2>
              <p className="text-lg text-gray-300 mb-4">
                We believe every student-athlete deserves access to guidance and support from those who truly understand their unique journey. The challenges of balancing athletic performance, academic excellence, and personal well-being are real—and you don't have to face them alone.
              </p>
              <p className="text-lg text-gray-300 mb-4">
                Second Half bridges the gap between current student-athletes and successful former athletes who have navigated these same waters. Our platform creates meaningful connections that help you thrive both on and off the field.
              </p>
              <p className="text-lg text-gray-300">
                Whether you're dealing with mental health challenges, planning your career, or preparing for life after sports, our mentors are here to help you succeed.
              </p>
            </div>
            <div>
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1609503842755-77f4a81d69ae?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcG9ydHMlMjBtZW50b3JzaGlwJTIwY29hY2hpbmd8ZW58MXx8fHwxNzc3MDU1NTcyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Sports mentorship"
                className="rounded-lg shadow-xl w-full h-[400px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 px-4 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-300">
              These principles guide everything we do at Second Half
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center border-2 border-gray-800 bg-gray-800">
              <CardHeader>
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Empathy</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  We understand the unique pressures and challenges student-athletes face because we've been there.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center border-2 border-gray-800 bg-gray-800">
              <CardHeader>
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Excellence</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  We're committed to providing high-quality mentorship that helps you excel in all areas of life.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center border-2 border-gray-800 bg-gray-800">
              <CardHeader>
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lightbulb className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  We believe in continuous learning and development, both during and after your athletic career.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="py-20 px-4 bg-gray-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              What We Offer
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="flex gap-4">
              <div className="w-2 bg-blue-600 rounded-full"></div>
              <div>
                <h3 className="text-xl font-semibold mb-2 text-white">Mental Health Support</h3>
                <p className="text-gray-400">
                  Connect with mentors who can help you navigate stress, anxiety, burnout, and the mental challenges of competitive sports.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-2 bg-blue-600 rounded-full"></div>
              <div>
                <h3 className="text-xl font-semibold mb-2 text-white">Career Development</h3>
                <p className="text-gray-400">
                  Get guidance on internships, job opportunities, networking, and building a career outside of athletics.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-2 bg-blue-600 rounded-full"></div>
              <div>
                <h3 className="text-xl font-semibold mb-2 text-white">Life Transitions</h3>
                <p className="text-gray-400">
                  Prepare for life after sports with mentors who have successfully made the transition to new careers and identities.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-2 bg-blue-600 rounded-full"></div>
              <div>
                <h3 className="text-xl font-semibold mb-2 text-white">Academic Balance</h3>
                <p className="text-gray-400">
                  Learn strategies for managing academic demands while maintaining peak athletic performance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-4 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              Built By Athletes, For Athletes
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Our team consists of former student-athletes, mental health professionals, and career counselors who are passionate about supporting the next generation of athletes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <ImageWithFallback
              src="https://images.unsplash.com/flagged/photo-1568407371446-a239664fb4f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXZlcnNlJTIwYXRobGV0ZXMlMjB0ZWFtfGVufDF8fHx8MTc3NzA1NTU3M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Diverse team of athletes"
              className="rounded-lg shadow-xl w-full h-[300px] object-cover"
            />
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1620302044885-63a750e08a71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZW50YWwlMjBoZWFsdGglMjB3ZWxsbmVzc3xlbnwxfHx8fDE3NzcwNTU1NzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Mental health and wellness"
              className="rounded-lg shadow-xl w-full h-[300px] object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
