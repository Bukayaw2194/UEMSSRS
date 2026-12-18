package com.bahirw.uemssrs.dto;

import java.util.Map;

public class DashboardStats {
    private long totalReports;
    private long submitted;
    private long underReview;
    private long assigned;
    private long investigating;
    private long resolved;
    private long closed;
    private long unassigned;
    private Map<String, Long> byCategory;

    public long getTotalReports()                    { return totalReports; }
    public void setTotalReports(long t)              { this.totalReports = t; }
    public long getSubmitted()                       { return submitted; }
    public void setSubmitted(long s)                 { this.submitted = s; }
    public long getUnderReview()                     { return underReview; }
    public void setUnderReview(long u)               { this.underReview = u; }
    public long getAssigned()                        { return assigned; }
    public void setAssigned(long a)                  { this.assigned = a; }
    public long getInvestigating()                   { return investigating; }
    public void setInvestigating(long i)             { this.investigating = i; }
    public long getResolved()                        { return resolved; }
    public void setResolved(long r)                  { this.resolved = r; }
    public long getClosed()                          { return closed; }
    public void setClosed(long c)                    { this.closed = c; }
    public long getUnassigned()                      { return unassigned; }
    public void setUnassigned(long u)                { this.unassigned = u; }
    public Map<String, Long> getByCategory()         { return byCategory; }
    public void setByCategory(Map<String, Long> b)   { this.byCategory = b; }
}
