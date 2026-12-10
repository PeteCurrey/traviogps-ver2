import { useState } from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  TrendingDown,
  AlertCircle,
  Zap,
  RefreshCw,
  ArrowUpRight,
  Truck,
  Building2,
  DollarSign,
  Users,
  BarChart3,
  Lightbulb,
  Plus,
  Save
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";

export function MarketTrends() {
  const [selectedArea, setSelectedArea] = useState("all");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTrend, setNewTrend] = useState({
    title: "",
    description: "",
    trend_type: "price_change",
    area: "",
    impact_level: "medium"
  });
  const queryClient = useQueryClient();

  // Fetch real market trends from database
  const { data: trends, isLoading } = useQuery({
    queryKey: ['market-trends', selectedArea],
    queryFn: async () => {
      let query = supabase
        .from('market_trends')
        .select('*')
        .order('recorded_at', { ascending: false })
        .limit(20);
      
      if (selectedArea !== 'all') {
        query = query.eq('area', selectedArea);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }
  });

  // Fetch open enquiries for stats
  const { data: enquiries } = useQuery({
    queryKey: ['enquiry-stats'],
    queryFn: async () => {
      // vehicle_value and vehicle_type are in the generated types but not in
      // the database, so this query used to fail with a 400 and leave every
      // figure below at zero. industry and fleet_size arrive with the fleet
      // migration, so they are requested first and dropped if rejected.
      const base = 'status, lead_type, source';
      const rich = await supabase
        .from('leads')
        .select(`${base}, industry, fleet_size`)
        .in('status', ['new', 'contacted', 'qualified']);
      if (!rich.error) return rich.data || [];

      const fallback = await supabase
        .from('leads')
        .select(base)
        .in('status', ['new', 'contacted', 'qualified']);
      if (fallback.error) throw fallback.error;
      return fallback.data || [];
    }
  });

  // Add trend mutation
  const addTrend = useMutation({
    mutationFn: async (trend: typeof newTrend) => {
      const { error } = await supabase
        .from('market_trends')
        .insert([{
          ...trend,
          source: 'manual',
          is_actionable: true
        }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['market-trends'] });
      setIsAddOpen(false);
      setNewTrend({
        title: "",
        description: "",
        trend_type: "price_change",
        area: "",
        impact_level: "medium"
      });
      toast.success("Market trend recorded");
    },
    onError: () => {
      toast.error("Failed to add trend");
    }
  });

  // Stats from real enquiries.
  //
  // There is deliberately no average value here. The consumer product put a
  // vehicle_value on each lead; a fleet enquiry has no monetary figure
  // attached, so showing one would mean inventing it. The breakdown is by
  // industry and fleet size, which the form actually asks for.
  type EnquiryRow = { industry?: string | null; fleet_size?: string | null };
  const rows = (enquiries ?? []) as EnquiryRow[];

  const openEnquiries = rows.length;
  const sized = rows.filter((e) => e.fleet_size);

  const industryBreakdown = rows.reduce((acc: Record<string, { count: number; sizes: string[] }>, e) => {
    const key = e.industry || "unspecified";
    if (!acc[key]) acc[key] = { count: 0, sizes: [] };
    acc[key].count++;
    if (e.fleet_size) acc[key].sizes.push(e.fleet_size);
    return acc;
  }, {}) || {};

  /** The band that comes up most often, or an empty string when none do. */
  const commonestSize = (sizes: string[]) => {
    if (!sizes.length) return "";
    const tally = sizes.reduce((acc: Record<string, number>, s) => {
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];
  };

  const industryData = Object.entries(industryBreakdown).map(([industry, data]) => ({
    industry,
    typicalSize: commonestSize(data.sizes),
    count: data.count,
    demand: data.count > 5 ? "High" : data.count > 2 ? "Medium" : "Low"
  })).slice(0, 5);

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-market-analyzer', {
        body: { 
          type: 'market_trend',
          data: { 
            industryData, 
            fleetEnquiries: sized.length,
            openEnquiries,
            recentTrends: trends?.slice(0, 5)
          },
          context: `Analyze current fleet management and telematics market trends in the UK. 
                    Consider seasonal patterns, economic factors, regulatory changes, and technology adoption.`
        }
      });

      if (error) throw error;
      setAiInsights(data.analysis);
      toast.success("Market Analysis Complete", {
        description: "AI insights have been generated"
      });
    } catch (error) {
      console.error("Analysis error:", error);
      toast.error("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-accent/20 rounded-xl">
            <TrendingUp className="h-6 w-6 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-light text-foreground">Market Trends</h2>
            <p className="text-muted-foreground">Monitor fleet industry trends and get AI insights</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedArea} onValueChange={setSelectedArea}>
            <SelectTrigger className="w-[180px]">
              <Building2 className="h-4 w-4 mr-2" />
              <SelectValue placeholder="All Industries" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Industries</SelectItem>
              {/* Matches the industries the fleet quote form offers. */}
              <SelectItem value="Construction">Construction</SelectItem>
              <SelectItem value="Logistics & Distribution">Logistics &amp; Distribution</SelectItem>
              <SelectItem value="Delivery & Courier">Delivery &amp; Courier</SelectItem>
              <SelectItem value="Field Service">Field Service</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Trend
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Market Trend</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input 
                    value={newTrend.title}
                    onChange={(e) => setNewTrend({ ...newTrend, title: e.target.value })}
                    placeholder="e.g., Rise in keyless theft of luxury SUVs"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea 
                    value={newTrend.description}
                    onChange={(e) => setNewTrend({ ...newTrend, description: e.target.value })}
                    placeholder="Describe the market trend..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select 
                      value={newTrend.trend_type} 
                      onValueChange={(v) => setNewTrend({ ...newTrend, trend_type: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="price_change">Price Change</SelectItem>
                        <SelectItem value="demand_shift">Demand Shift</SelectItem>
                        <SelectItem value="supply_change">Supply Change</SelectItem>
                        <SelectItem value="economic">Economic Factor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Impact Level</Label>
                    <Select 
                      value={newTrend.impact_level} 
                      onValueChange={(v) => setNewTrend({ ...newTrend, impact_level: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Area</Label>
                  <Input 
                    value={newTrend.area}
                    onChange={(e) => setNewTrend({ ...newTrend, area: e.target.value })}
                    placeholder="e.g., Sheffield"
                  />
                </div>
                <Button 
                  onClick={() => addTrend.mutate(newTrend)}
                  disabled={!newTrend.title || addTrend.isPending}
                  className="w-full"
                >
                  {addTrend.isPending ? "Saving..." : "Save Trend"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          
          <Button 
            onClick={handleRunAnalysis} 
            disabled={isAnalyzing}
            className="bg-accent hover:bg-accent/90"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                AI Analysis
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Truck className="h-8 w-8 text-accent/60" />
                <Badge className="bg-green-500/20 text-green-500 border-0">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              </div>
              <p className="text-2xl font-light text-foreground">
                {sized.length > 0 ? sized.length : '—'}
              </p>
              <p className="text-sm text-muted-foreground">Fleet Size Recorded</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <BarChart3 className="h-8 w-8 text-accent/60" />
                <Badge variant="outline">Live</Badge>
              </div>
              <p className="text-2xl font-light text-foreground">{openEnquiries}</p>
              <p className="text-sm text-muted-foreground">Open Enquiries</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Users className="h-8 w-8 text-accent/60" />
                <Badge variant="secondary">Tracked</Badge>
              </div>
              <p className="text-2xl font-light text-foreground">{trends?.length || 0}</p>
              <p className="text-sm text-muted-foreground">Market Trends</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Building2 className="h-8 w-8 text-accent/60" />
                <Badge variant="outline">Segments</Badge>
              </div>
              <p className="text-2xl font-light text-foreground">{Object.keys(industryBreakdown).length}</p>
              <p className="text-sm text-muted-foreground">Industries</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Area Breakdown */}
      {industryData.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Industry Breakdown</CardTitle>
            <CardDescription>Enquiry volume and typical fleet size by industry</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {industryData.map((segment, index) => (
                <motion.div
                  key={segment.industry}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 rounded-lg bg-secondary/50 border border-border hover:border-accent/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Building2 className="h-4 w-4 text-accent" />
                    <Badge 
                      variant={segment.demand === "High" ? "default" : segment.demand === "Medium" ? "secondary" : "outline"}
                      className="text-xs"
                    >
                      {segment.demand}
                    </Badge>
                  </div>
                  <h4 className="font-light text-foreground capitalize">{segment.industry}</h4>
                  <p className="text-lg font-light text-accent">
                    {segment.typicalSize ? `${segment.typicalSize} vehicles` : '—'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {segment.count} enquir{segment.count !== 1 ? 'ies' : 'y'}
                  </p>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Trends */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Recent Market Trends</CardTitle>
          <CardDescription>Latest recorded market observations</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-8 w-8 text-accent animate-spin" />
            </div>
          ) : trends?.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-light text-foreground mb-2">No Trends Recorded</h3>
              <p className="text-muted-foreground mb-4">
                Start recording market trends to track changes over time
              </p>
              <Button onClick={() => setIsAddOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Trend
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {trends.map((trend, index) => (
                <motion.div
                  key={trend.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 rounded-lg bg-secondary/50 border border-border"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-light text-foreground">{trend.title}</h4>
                        <Badge 
                          variant={
                            trend.impact_level === 'high' ? 'destructive' : 
                            trend.impact_level === 'medium' ? 'default' : 'outline'
                          }
                        >
                          {trend.impact_level}
                        </Badge>
                      </div>
                      {trend.description && (
                        <p className="text-sm text-muted-foreground">{trend.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(trend.recorded_at), "MMM d, yyyy")}
                        </span>
                        {trend.area && (
                          <span className="text-xs text-accent flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {trend.area}
                          </span>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {trend.trend_type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Insights */}
      {aiInsights && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-r from-accent/10 to-accent/5 border-accent/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-accent" />
                AI Market Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {aiInsights.summary && (
                <p className="text-foreground">{aiInsights.summary}</p>
              )}
              {aiInsights.keyInsights && (
                <div className="space-y-2">
                  <h4 className="font-light text-foreground">Key Insights:</h4>
                  <ul className="space-y-1">
                    {aiInsights.keyInsights.map((insight: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <ArrowUpRight className="h-4 w-4 text-accent mt-0.5" />
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {aiInsights.recommendations && (
                <div className="space-y-2">
                  <h4 className="font-light text-foreground">Recommendations:</h4>
                  <ul className="space-y-1">
                    {aiInsights.recommendations.map((rec: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Zap className="h-4 w-4 text-accent mt-0.5" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {aiInsights.actionItems && (
                <div className="space-y-2">
                  <h4 className="font-light text-foreground">Action Items:</h4>
                  <ul className="space-y-1">
                    {aiInsights.actionItems.map((action: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <AlertCircle className="h-4 w-4 text-accent mt-0.5" />
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
