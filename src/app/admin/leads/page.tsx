"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, MoreHorizontal, Mail, Phone, Check, X, Clock, Briefcase, Truck, Building2, Wrench, Car, Home, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  selectLeads,
  deleteLead,
  LEGACY_LEAD_TYPES,
  FLEET_LEAD_TYPES,
  type LeadFleetFields,
  type LeadPrivateFields,
  type LeadStatus,
} from "@/lib/leads";

/**
 * The shape this page renders, rather than Tables<"leads">.
 *
 * The generated types describe a database that was never created: they claim
 * vehicle_make, vehicle_value, installation_postcode, keyless_entry,
 * overnight_storage, existing_tracker and preferred_contact_time, none of
 * which exist on production. This page used to render all eleven of them. It
 * only appeared to work because it selected "*", so the phantom fields came
 * back undefined and every block that depended on them stayed hidden.
 *
 * The fleet fields are optional because they arrive with
 * 20261209160000_fleet_lead_fields.sql, which has not been applied yet.
 */
type Lead = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  lead_type: string;
  status: string | null;
  source: string | null;
  message: string | null;
  notes: string | null;
  created_at: string;
  contacted_at: string | null;
} & LeadFleetFields & LeadPrivateFields;

const LEAD_TYPE_LABELS: Record<string, string> = {
  enquiry: "Direct enquiry",
  general: "General support",
  quote: "Quote request",
  demo: "Demo booking",
  valuation: "Quote request (legacy)",
  viewing: "Demo booking (legacy)",
};

const statusColors: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  contacted: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  qualified: "bg-green-500/10 text-green-500 border-green-500/20",
  converted: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  closed: "bg-muted text-muted-foreground border-border",
};

export default function LeadsAdminPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  // False until the fleet migration has run. Drives the filter list and the
  // notice on the detail panel, so the page says which schema it is reading.
  const [hasDetailColumns, setHasDetailColumns] = useState(false);
  const { toast } = useToast();
  // Only admins may delete; RLS enforces it, this just avoids offering an
  // action that would silently do nothing.
  const { isAdmin } = useAuth();
  const [pendingDelete, setPendingDelete] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLeads = async () => {
    const { rows, hasDetailColumns, error } = await selectLeads({
      status: statusFilter === "all" ? undefined : statusFilter,
      leadType: typeFilter === "all" ? undefined : typeFilter,
    });

    if (error) {
      console.error("Error fetching leads:", error);
      toast({
        title: "Error",
        description: "Failed to load leads from database",
        variant: "destructive",
      });
    } else {
      setLeads(rows as unknown as Lead[]);
      setHasDetailColumns(hasDetailColumns);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, [statusFilter, typeFilter]);

  const updateLeadStatus = async (id: string, status: LeadStatus) => {
    try {
      const { error } = await supabase
        .from("leads")
        // Only set contacted_at when moving to contacted. Sending undefined
        // for the other statuses would be dropped from the JSON body anyway,
        // but spelling it out keeps the update to the columns it means.
        .update(
          status === "contacted"
            ? { status, contacted_at: new Date().toISOString() }
            : { status }
        )
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Status updated",
        description: `Lead status changed to ${status}`,
      });
      fetchLeads();
    } catch (error) {
      console.error("Error updating lead:", error);
      toast({
        title: "Update failed",
        description: "Failed to update lead status",
        variant: "destructive",
      });
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const { deleted, error } = await deleteLead(pendingDelete.id);
    setDeleting(false);

    if (!deleted) {
      toast({
        title: "Not deleted",
        description: error ?? "The lead is still there.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Lead deleted",
      description: `${pendingDelete.first_name} ${pendingDelete.last_name} has been removed permanently.`,
    });
    setPendingDelete(null);
    setSelectedLead(null);
    fetchLeads();
  };

  const filteredLeads = leads.filter((lead) =>
    `${lead.first_name} ${lead.last_name} ${lead.email}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-light text-foreground">Platform Leads</h1>
          <p className="text-muted-foreground font-light">Manage and track all incoming acquisition requests</p>
        </div>
        <div className="bg-accent/10 px-4 py-2 rounded-xl border border-accent/20">
          <span className="text-accent font-light">{leads.length}</span>
          <span className="text-accent/70 text-sm ml-2 uppercase tracking-wider font-light">Total Records</span>
        </div>
      </div>

      {/* Filters Hub */}
      <div className="bg-card border border-border rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 bg-background border-border h-12 focus:ring-accent"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] bg-background border-border h-12 font-light">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Global Status</SelectItem>
                <SelectItem value="new">New Entry</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="qualified">Qualified</SelectItem>
                <SelectItem value="converted">Converted</SelectItem>
                <SelectItem value="closed">Closed Archive</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[160px] bg-background border-border h-12 font-light">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Channels</SelectItem>
                {/*
                  The enum labels differ either side of the purge migration:
                  valuation and viewing today, quote and demo after. Offering
                  the wrong set returns an empty list with no explanation, so
                  the options follow whichever schema is actually live.
                */}
                {(hasDetailColumns ? FLEET_LEAD_TYPES : LEGACY_LEAD_TYPES).map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">
                    {LEAD_TYPE_LABELS[t] ?? t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" className="h-12 px-6 font-light" onClick={() => {
              setSearchQuery("");
              setStatusFilter("all");
              setTypeFilter("all");
            }}>
              Reset Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Leads Registry */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50 border-b border-border">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-light text-muted-foreground uppercase tracking-wider">Contact Detail</th>
                <th className="text-left px-6 py-4 text-xs font-light text-muted-foreground uppercase tracking-wider hidden md:table-cell">Acquisition Channel</th>
                <th className="text-left px-6 py-4 text-xs font-light text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Creation Time</th>
                <th className="text-left px-6 py-4 text-xs font-light text-muted-foreground uppercase tracking-wider">Internal Status</th>
                <th className="text-right px-6 py-4 text-xs font-light text-muted-foreground uppercase tracking-wider">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <Search className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-light text-foreground">No records matched</h3>
                    <p className="text-muted-foreground max-w-xs mx-auto">Try adjusting your search query or filter parameters.</p>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead, idx) => (
                  <motion.tr
                    key={lead.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="hover:bg-secondary/30 cursor-pointer group transition-colors"
                    onClick={() => setSelectedLead(lead)}
                  >
                    <td className="px-6 py-4 text-sm">
                      <div className="flex flex-col">
                        <span className="font-light text-foreground group-hover:text-accent transition-colors">
                          {lead.first_name} {lead.last_name}
                        </span>
                        <span className="text-muted-foreground font-light">{lead.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm hidden md:table-cell font-light">
                      {LEAD_TYPE_LABELS[lead.lead_type] ?? lead.lead_type}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground text-sm hidden lg:table-cell font-light">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        {format(new Date(lead.created_at), "dd MMM yyyy")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center px-3 py-1 rounded-full text-[10px] font-light uppercase tracking-wider border",
                        statusColors[lead.status || "new"]
                      )}>
                        {lead.status || "new"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-full">
                            <MoreHorizontal className="h-5 w-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 p-2">
                          <DropdownMenuItem asChild className="rounded-lg py-3 cursor-pointer">
                            <a href={`mailto:${lead.email}`}>
                              <Mail className="h-4 w-4 mr-3 text-accent" />
                              Send Verification Email
                            </a>
                          </DropdownMenuItem>
                          {lead.phone && (
                            <DropdownMenuItem asChild className="rounded-lg py-3 cursor-pointer">
                              <a href={`tel:${lead.phone}`}>
                                <Phone className="h-4 w-4 mr-3 text-accent" />
                                Direct Voice Call
                              </a>
                            </DropdownMenuItem>
                          )}
                          <div className="h-px bg-border my-2" />
                          <DropdownMenuItem className="rounded-lg py-3 cursor-pointer" onClick={() => updateLeadStatus(lead.id, "contacted")}>
                            <Check className="h-4 w-4 mr-3 text-yellow-500" />
                            Mark as Contacted
                          </DropdownMenuItem>
                          <DropdownMenuItem className="rounded-lg py-3 cursor-pointer" onClick={() => updateLeadStatus(lead.id, "qualified")}>
                            <Check className="h-4 w-4 mr-3 text-green-500" />
                            Mark as Qualified
                          </DropdownMenuItem>
                          <DropdownMenuItem className="rounded-lg py-3 cursor-pointer" onClick={() => updateLeadStatus(lead.id, "closed")}>
                            <X className="h-4 w-4 mr-3 text-muted-foreground" />
                            Archive Information
                          </DropdownMenuItem>
                          {/*
                            Archive sets status to closed and keeps the record,
                            which is what almost every case wants. Delete is
                            separated below it and marked, because it cannot be
                            undone and only an admin can do it.
                          */}
                          {isAdmin && (
                            <>
                              <div className="h-px bg-border my-2" />
                              <DropdownMenuItem
                                className="rounded-lg py-3 cursor-pointer text-destructive focus:text-destructive"
                                onClick={() => setPendingDelete(lead)}
                              >
                                <Trash2 className="h-4 w-4 mr-3" />
                                Delete permanently
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permanent delete, confirmed */}
      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && !deleting && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {pendingDelete?.first_name} {pendingDelete?.last_name}?
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>
                  This removes the enquiry and everything on it, including the
                  message and any vehicle details. It cannot be undone and
                  there is no trash to recover it from.
                </p>
                <p className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm">
                  {pendingDelete?.email}
                  {pendingDelete?.source ? ` · ${pendingDelete.source}` : ""}
                  {pendingDelete
                    ? ` · ${format(new Date(pendingDelete.created_at), "dd MMM yyyy")}`
                    : ""}
                </p>
                <p>
                  To keep the record but take it out of the way, close this and
                  choose Archive Information instead.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                // Keep the dialog open while the delete runs, so the result
                // can be reported rather than the dialog closing on a hope.
                e.preventDefault();
                confirmDelete();
              }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting" : "Delete permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Detail Overlay */}
      <Dialog open={!!selectedLead} onOpenChange={() => setSelectedLead(null)}>
        <DialogContent className="bg-card border-border max-w-2xl p-0 overflow-hidden rounded-2xl shadow-2xl">
          <DialogHeader className="p-8 pb-0">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-accent/10 border-2 border-accent/20 flex items-center justify-center">
                <span className="text-2xl font-light text-accent">{selectedLead?.first_name?.[0].toUpperCase()}</span>
              </div>
              <div>
                <DialogTitle className="font-light text-2xl text-foreground">
                  {selectedLead?.first_name} {selectedLead?.last_name}
                </DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn(
                    "text-[10px] font-light uppercase tracking-widest px-2 py-0.5 rounded-full border",
                    statusColors[selectedLead?.status || "new"]
                  )}>
                    {selectedLead?.status || "new"}
                  </span>
                </div>
              </div>
            </div>
          </DialogHeader>
          
          <div className="p-8 pt-6 space-y-8">
            <div className="grid grid-cols-2 gap-8 p-6 bg-secondary/30 rounded-2xl border border-border/50">
              <div className="space-y-1">
                <p className="text-[10px] font-light text-muted-foreground uppercase tracking-wider">Email Communication</p>
                <a href={`mailto:${selectedLead?.email}`} className="text-foreground font-light hover:text-accent transition-colors block">
                  {selectedLead?.email}
                </a>
              </div>
              {selectedLead?.phone && (
                <div className="space-y-1">
                  <p className="text-[10px] font-light text-muted-foreground uppercase tracking-wider">Direct Access</p>
                  <a href={`tel:${selectedLead?.phone}`} className="text-foreground font-light hover:text-accent transition-colors block">
                    {selectedLead?.phone}
                  </a>
                </div>
              )}
              <div className="space-y-1">
                <p className="text-[10px] font-light text-muted-foreground uppercase tracking-wider">Creation Node</p>
                <p className="text-foreground font-light">{selectedLead ? format(new Date(selectedLead.created_at), "dd MMM yyyy HH:mm") : ""}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-light text-muted-foreground uppercase tracking-wider">Intent Segment</p>
                <p className="text-foreground font-light flex items-center gap-2">
                  <Briefcase className="h-3 w-3 text-accent" />
                  {selectedLead ? LEAD_TYPE_LABELS[selectedLead.lead_type] ?? selectedLead.lead_type : ""}
                </p>
              </div>
            </div>

            {selectedLead?.message && (
              <div className="space-y-3">
                <p className="text-[10px] font-light text-muted-foreground uppercase tracking-wider">Core Communication</p>
                <div className="bg-card border border-border p-5 rounded-2xl shadow-sm text-foreground leading-relaxed italic">
                  "{selectedLead.message}"
                </div>
              </div>
            )}

            {hasDetailColumns &&
              (selectedLead?.vehicle_category ||
                selectedLead?.vehicle_value_band ||
                selectedLead?.overnight_storage) && (
                <div className="space-y-3">
                  <p className="text-[10px] font-light text-muted-foreground uppercase tracking-wider">
                    Vehicle &amp; Risk
                  </p>
                  <div className="bg-accent/5 border border-accent/10 p-5 rounded-2xl space-y-4">
                    <div className="flex items-start gap-4">
                      <Car className="h-5 w-5 text-accent flex-shrink-0 mt-1" />
                      <div className="space-y-1">
                        {selectedLead.vehicle_category && (
                          <p className="text-foreground font-light">{selectedLead.vehicle_category}</p>
                        )}
                        {selectedLead.vehicle_value_band && (
                          <p className="text-muted-foreground font-light">
                            Approximate value: {selectedLead.vehicle_value_band}
                          </p>
                        )}
                      </div>
                    </div>
                    {(selectedLead.overnight_storage || selectedLead.vehicle_postcode) && (
                      <div className="flex items-start gap-4">
                        <Home className="h-5 w-5 text-accent flex-shrink-0 mt-1" />
                        <div className="space-y-1">
                          {selectedLead.overnight_storage && (
                            <p className="text-foreground font-light">{selectedLead.overnight_storage}</p>
                          )}
                          {selectedLead.vehicle_postcode && (
                            <p className="text-muted-foreground font-light">{selectedLead.vehicle_postcode}</p>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-3">
                      {selectedLead.keyless_entry && (
                        <span className="bg-card px-3 py-1 rounded-lg text-xs font-light text-accent border border-accent/10">
                          KEYLESS: {selectedLead.keyless_entry.toUpperCase()}
                        </span>
                      )}
                      {selectedLead.existing_tracker && (
                        <span className="bg-card px-3 py-1 rounded-lg text-xs font-light text-accent border border-accent/10">
                          {selectedLead.existing_tracker.toUpperCase()}
                        </span>
                      )}
                      {selectedLead.preferred_contact_time && (
                        <span className="bg-card px-3 py-1 rounded-lg text-xs font-light text-accent border border-accent/10">
                          PREFERS: {selectedLead.preferred_contact_time.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

            {hasDetailColumns &&
              (selectedLead?.company_name ||
                selectedLead?.fleet_size ||
                selectedLead?.industry ||
                selectedLead?.fleet_vehicle_types?.length ||
                selectedLead?.products_interested?.length) && (
                <div className="space-y-3">
                  <p className="text-[10px] font-light text-muted-foreground uppercase tracking-wider">
                    Fleet &amp; Requirements
                  </p>
                  <div className="bg-accent/5 border border-accent/10 p-5 rounded-2xl space-y-4">
                    {(selectedLead.company_name || selectedLead.industry) && (
                      <div className="flex items-start gap-4">
                        <Building2 className="h-5 w-5 text-accent flex-shrink-0 mt-1" />
                        <div className="space-y-1">
                          {selectedLead.company_name && (
                            <p className="text-foreground font-light">{selectedLead.company_name}</p>
                          )}
                          {selectedLead.industry && (
                            <p className="text-muted-foreground font-light">{selectedLead.industry}</p>
                          )}
                        </div>
                      </div>
                    )}
                    {(selectedLead.fleet_size || selectedLead.fleet_vehicle_types?.length) && (
                      <div className="flex items-start gap-4">
                        <Truck className="h-5 w-5 text-accent flex-shrink-0 mt-1" />
                        <div className="space-y-1">
                          {selectedLead.fleet_size && (
                            <p className="text-foreground font-light">
                              {selectedLead.fleet_size} vehicles
                            </p>
                          )}
                          {selectedLead.fleet_vehicle_types?.length ? (
                            <p className="text-muted-foreground font-light">
                              {selectedLead.fleet_vehicle_types.join(", ")}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    )}
                    {selectedLead.products_interested?.length ? (
                      <div className="flex items-start gap-4">
                        <Wrench className="h-5 w-5 text-accent flex-shrink-0 mt-1" />
                        <div className="flex flex-wrap gap-2">
                          {selectedLead.products_interested.map((product) => (
                            <span
                              key={product}
                              className="bg-card px-3 py-1 rounded-lg text-xs font-light text-accent border border-accent/10"
                            >
                              {product}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {selectedLead.current_provider && (
                      <p className="text-xs font-light text-muted-foreground">
                        Current tracking: {selectedLead.current_provider}
                      </p>
                    )}
                  </div>
                </div>
              )}

            {!hasDetailColumns && (
              <p className="text-xs font-light text-muted-foreground">
                The enquiry details are inside the message above. They become
                filterable columns once the lead field migrations have been
                applied.
              </p>
            )}

            <div className="flex gap-4 pt-4 border-t border-border/50">
              <Button asChild className="flex-1 h-14 font-light bg-accent hover:bg-accent/90 text-accent-foreground text-lg rounded-xl">
                <a href={`mailto:${selectedLead?.email}`}>
                  <Mail className="h-5 w-5 mr-3" />
                  Initiate Correspondence
                </a>
              </Button>
              {selectedLead?.phone && (
                <Button asChild variant="outline" className="flex-1 h-14 font-light rounded-xl border-2">
                  <a href={`tel:${selectedLead?.phone}`}>
                    <Phone className="h-5 w-5 mr-3" />
                    Direct Dial
                  </a>
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
