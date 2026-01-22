import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Activity, ShieldCheck, Users, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded flex items-center justify-center text-white font-bold">HC</div>
            <span className="text-xl font-display font-bold text-primary">HealthCloud</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link href="/">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <a href="/api/login">
                <Button>Sign In</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden pt-16 pb-32">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:w-1/2 space-y-6"
            >
              <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm text-muted-foreground bg-slate-50">
                <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
                NHS Compliant Virtual Ward Platform
              </div>
              <h1 className="text-5xl lg:text-6xl font-display font-bold leading-tight text-slate-900">
                Better care, <br/>
                <span className="text-primary">right where they are.</span>
              </h1>
              <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
                Empower your clinical teams to monitor patients remotely with real-time vitals, automated alerts, and secure care planning.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a href="/api/login">
                  <Button size="lg" className="w-full sm:w-auto text-lg h-12 px-8 shadow-lg shadow-primary/20">
                    Clinician Login <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg h-12">
                  View Documentation
                </Button>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="lg:w-1/2"
            >
              <div className="relative rounded-2xl bg-gradient-to-br from-slate-100 to-white p-2 shadow-2xl border border-slate-200">
                {/* Abstract UI Mockup */}
                <div className="rounded-xl bg-white overflow-hidden border border-slate-100">
                  <div className="h-10 border-b bg-slate-50 flex items-center px-4 gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-400"></div>
                    <div className="h-3 w-3 rounded-full bg-amber-400"></div>
                    <div className="h-3 w-3 rounded-full bg-green-400"></div>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="flex justify-between items-center">
                      <div className="space-y-2">
                        <div className="h-8 w-48 bg-slate-100 rounded animate-pulse"></div>
                        <div className="h-4 w-32 bg-slate-50 rounded animate-pulse"></div>
                      </div>
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <Activity className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-32 rounded-lg bg-slate-50 border border-slate-100 p-4 space-y-3">
                          <div className="h-8 w-8 rounded bg-white shadow-sm"></div>
                          <div className="h-4 w-16 bg-slate-200 rounded"></div>
                          <div className="h-6 w-12 bg-slate-300 rounded"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold font-display text-slate-900 mb-4">Clinical Grade Reliability</h2>
            <p className="text-slate-600">Built to NHS standards for security and accessibility. Designed for rapid clinical decision making.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100">
              <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-6">
                <Activity className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Real-time Monitoring</h3>
              <p className="text-slate-600">Instant visibility of patient vitals with automated risk scoring and trend analysis.</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100">
              <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Secure & Compliant</h3>
              <p className="text-slate-600">Full audit trails, role-based access control, and encrypted data transmission.</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100">
              <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-6">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Care Coordination</h3>
              <p className="text-slate-600">Seamless task management and alerting system for multidisciplinary teams.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
