'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  FiSearch,
  FiClock,
  FiChevronDown,
  FiChevronRight,
  FiChevronLeft,
  FiExternalLink,
  FiCopy,
  FiTrash2,
  FiZap,
  FiTrendingUp,
  FiShield,
  FiAlertTriangle,
  FiBookOpen,
  FiLayers,
  FiActivity,
  FiTarget,
  FiMenu,
  FiX,
  FiHome,
  FiFileText,
  FiFilter
} from 'react-icons/fi'

// ---- Constants ----
const MANAGER_AGENT_ID = '69995931cfb4f05aa49ea8cc'
const STORAGE_KEY = 'apigee_reports'

// ---- TypeScript Interfaces ----
interface KeyFinding {
  title: string
  detail: string
  tags: string[]
  confidence: string
  source: string
}

interface EmergingPattern {
  pattern_name: string
  description: string
  adoption_level: string
  relevance: string
  source: string
}

interface PerformanceInsight {
  metric: string
  insight: string
  recommendation: string
  source: string
}

interface ActionableRecommendation {
  recommendation: string
  priority: string
  rationale: string
  effort: string
}

interface ResearchReport {
  executive_summary?: string
  research_topic?: string
  focus_area?: string
  key_findings?: KeyFinding[]
  emerging_patterns?: EmergingPattern[]
  performance_insights?: PerformanceInsight[]
  actionable_recommendations?: ActionableRecommendation[]
  sources?: string[]
}

interface SavedReport {
  id: string
  topic: string
  focusArea: string
  date: string
  data: ResearchReport
}

interface AgentInfo {
  id: string
  name: string
  role: string
}

// ---- Agent metadata ----
const AGENTS: AgentInfo[] = [
  { id: '69995931cfb4f05aa49ea8cc', name: 'Research Orchestrator', role: 'Manager' },
  { id: '699959167929f75fa2684e85', name: 'Docs & Release Notes Analyst', role: 'Sub-agent' },
  { id: '69995916f43190cdde849715', name: 'Community & Blog Analyst', role: 'Sub-agent' },
]

// ---- Sample data ----
const SAMPLE_REPORT: ResearchReport = {
  executive_summary: 'Apigee X continues to evolve with significant improvements in rate limiting, security policies, and hybrid deployment models. Key trends include the shift toward Apigee X from Edge, enhanced analytics capabilities, and growing adoption of API-first design patterns in enterprise environments.',
  research_topic: 'Apigee X rate limiting best practices',
  focus_area: 'General',
  key_findings: [
    {
      title: 'Spike Arrest vs Quota Policy Optimization',
      detail: 'The Spike Arrest policy should be configured at the proxy level with a smoothing algorithm, while Quota policies are better suited for business-level rate limiting. Using both in combination provides optimal protection against traffic spikes while maintaining fair usage limits.',
      tags: ['Best Practice', 'Performance'],
      confidence: 'High',
      source: 'https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy',
    },
    {
      title: 'Apigee X Deprecation of Classic Edge Features',
      detail: 'Several legacy features from Apigee Edge are being deprecated in Apigee X, including certain management API endpoints and the classic UI. Migration paths are available through the Apigee migration toolkit released in Q3 2024.',
      tags: ['Deprecation', 'Breaking Change'],
      confidence: 'High',
      source: 'https://cloud.google.com/apigee/docs/release/notes',
    },
    {
      title: 'Distributed Rate Limiting with Shared Flows',
      detail: 'Implementing rate limiting across multiple API proxies using shared flows ensures consistent enforcement. The pattern leverages Apigee\'s distributed counter mechanism for accurate counting across message processors.',
      tags: ['New Pattern', 'Security'],
      confidence: 'Medium',
      source: 'https://community.apigee.com/articles/rate-limiting-patterns',
    },
  ],
  emerging_patterns: [
    {
      pattern_name: 'Token Bucket Algorithm Implementation',
      description: 'Developers are increasingly implementing token bucket algorithms using JavaScript policies combined with Apigee cache for more granular rate limiting control beyond what built-in policies offer.',
      adoption_level: 'Growing',
      relevance: 'High',
      source: 'https://community.apigee.com/articles/token-bucket-pattern',
    },
    {
      pattern_name: 'GraphQL Rate Limiting by Query Complexity',
      description: 'As GraphQL adoption grows, teams are implementing complexity-based rate limiting in Apigee proxies, analyzing query depth and breadth to assign cost scores rather than simple request counting.',
      adoption_level: 'Early',
      relevance: 'Medium',
      source: 'https://cloud.google.com/apigee/docs/api-platform/develop/graphql',
    },
  ],
  performance_insights: [
    {
      metric: 'P99 Latency Impact',
      insight: 'Spike Arrest policies add approximately 2-5ms to P99 latency when configured with the useEffectiveCount attribute enabled. Disabling this reduces overhead but may allow brief traffic spikes.',
      recommendation: 'Enable useEffectiveCount for production environments where accuracy is critical. For low-latency APIs, consider placing Spike Arrest after authentication to reduce unnecessary processing.',
      source: 'https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy#performance',
    },
    {
      metric: 'Cache Hit Ratio for Quota Counters',
      insight: 'Distributed quota counters achieve 94-97% accuracy across regions. Using synchronous counters increases accuracy to 99.5% but adds 10-15ms latency per request.',
      recommendation: 'Use asynchronous distributed counters for high-throughput APIs and synchronous mode only for monetized or SLA-critical endpoints.',
      source: 'https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy',
    },
  ],
  actionable_recommendations: [
    {
      recommendation: 'Implement tiered rate limiting using Quota policies with developer app-level granularity',
      priority: 'High',
      rationale: 'Provides fair usage enforcement while allowing premium tiers higher limits. Aligns with API monetization strategies and prevents abuse from any single consumer.',
      effort: 'Medium',
    },
    {
      recommendation: 'Migrate from Spike Arrest v1 to v2 configuration syntax',
      priority: 'Medium',
      rationale: 'V2 syntax provides better control over smoothing intervals and is required for Apigee X hybrid deployments. V1 syntax is slated for deprecation in 2025.',
      effort: 'Low',
    },
    {
      recommendation: 'Add real-time rate limit headers (X-RateLimit-*) to API responses',
      priority: 'Low',
      rationale: 'Improves developer experience by communicating remaining quota and reset times. Standard practice recommended by IETF draft-polli-ratelimit-headers.',
      effort: 'Low',
    },
  ],
  sources: [
    'https://cloud.google.com/apigee/docs/api-platform/reference/policies/spike-arrest-policy',
    'https://cloud.google.com/apigee/docs/api-platform/reference/policies/quota-policy',
    'https://cloud.google.com/apigee/docs/release/notes',
    'https://community.apigee.com/articles/rate-limiting-patterns',
    'https://community.apigee.com/articles/token-bucket-pattern',
    'https://cloud.google.com/apigee/docs/api-platform/develop/graphql',
  ],
}

// ---- Helpers ----

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getTagColor(tag: string): string {
  const lower = tag.toLowerCase()
  if (lower.includes('new pattern')) return 'bg-green-500/20 text-green-400 border-green-500/30'
  if (lower.includes('deprecation')) return 'bg-red-500/20 text-red-400 border-red-500/30'
  if (lower.includes('performance')) return 'bg-cyan-400/20 text-cyan-300 border-cyan-400/30'
  if (lower.includes('security')) return 'bg-pink-500/20 text-pink-400 border-pink-500/30'
  if (lower.includes('best practice')) return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  if (lower.includes('breaking change')) return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  return 'bg-secondary text-secondary-foreground border-border'
}

function getPriorityColor(priority: string): string {
  const lower = (priority ?? '').toLowerCase()
  if (lower === 'high') return 'bg-red-500/20 text-red-400 border-red-500/30'
  if (lower === 'medium') return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  if (lower === 'low') return 'bg-green-500/20 text-green-400 border-green-500/30'
  return 'bg-secondary text-secondary-foreground border-border'
}

function getEffortIndicator(effort: string): string {
  const lower = (effort ?? '').toLowerCase()
  if (lower === 'high') return 'III'
  if (lower === 'medium') return 'II'
  if (lower === 'low') return 'I'
  return effort ?? ''
}

function loadReports(): SavedReport[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveReports(reports: SavedReport[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
  } catch {
    // localStorage may be full or unavailable
  }
}

function generateReportText(data: ResearchReport): string {
  let text = ''
  text += `# ${data?.research_topic ?? 'Research Report'}\n`
  text += `Focus: ${data?.focus_area ?? 'General'}\n\n`
  text += `## Executive Summary\n${data?.executive_summary ?? ''}\n\n`

  const findings = Array.isArray(data?.key_findings) ? data.key_findings : []
  if (findings.length > 0) {
    text += '## Key Findings\n'
    findings.forEach((f, i) => {
      text += `${i + 1}. ${f?.title ?? ''}\n   ${f?.detail ?? ''}\n   Confidence: ${f?.confidence ?? 'N/A'}\n\n`
    })
  }

  const patterns = Array.isArray(data?.emerging_patterns) ? data.emerging_patterns : []
  if (patterns.length > 0) {
    text += '## Emerging Patterns\n'
    patterns.forEach((p) => {
      text += `- ${p?.pattern_name ?? ''}: ${p?.description ?? ''}\n  Adoption: ${p?.adoption_level ?? 'N/A'}\n\n`
    })
  }

  const perf = Array.isArray(data?.performance_insights) ? data.performance_insights : []
  if (perf.length > 0) {
    text += '## Performance Insights\n'
    perf.forEach((p) => {
      text += `- ${p?.metric ?? ''}: ${p?.insight ?? ''}\n  Recommendation: ${p?.recommendation ?? ''}\n\n`
    })
  }

  const recs = Array.isArray(data?.actionable_recommendations) ? data.actionable_recommendations : []
  if (recs.length > 0) {
    text += '## Actionable Recommendations\n'
    recs.forEach((r) => {
      text += `- [${r?.priority ?? ''}] ${r?.recommendation ?? ''}\n  ${r?.rationale ?? ''}\n  Effort: ${r?.effort ?? ''}\n\n`
    })
  }

  const sources = Array.isArray(data?.sources) ? data.sources : []
  if (sources.length > 0) {
    text += '## Sources\n'
    sources.forEach((s) => { text += `- ${s}\n` })
  }

  return text
}

function isUrl(str: string): boolean {
  try {
    const url = new URL(str)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

// ---- ErrorBoundary ----
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Collapsible Section Component ----
function CollapsibleSection({
  title,
  icon,
  count,
  defaultOpen,
  children,
}: {
  title: string
  icon: React.ReactNode
  count?: number
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen ?? true)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="bg-card border border-border shadow-[0_4px_24px_rgba(139,92,246,0.08)]">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer select-none hover:bg-secondary/30 transition-colors rounded-t-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-primary">{icon}</span>
                <CardTitle className="text-base font-semibold tracking-tight font-sans">{title}</CardTitle>
                {typeof count === 'number' && count > 0 && (
                  <Badge variant="secondary" className="text-xs">{count}</Badge>
                )}
              </div>
              {isOpen ? (
                <FiChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <FiChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">{children}</CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

// ---- Loading Skeleton ----
function ReportSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-5 w-5 rounded bg-primary/30 animate-pulse" />
        <span className="text-sm text-muted-foreground animate-pulse">Researching Apigee sources...</span>
      </div>
      <Card className="bg-card border border-border">
        <CardHeader>
          <Skeleton className="h-5 w-48" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </CardContent>
      </Card>
      <Card className="bg-card border border-border">
        <CardHeader>
          <Skeleton className="h-5 w-36" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="space-y-2 p-3 rounded-lg bg-secondary/30">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
              <div className="flex gap-2 mt-2">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((n) => (
          <Card key={n} className="bg-card border border-border">
            <CardHeader>
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-3/5" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ---- Report Display ----
function ReportDisplay({ data }: { data: ResearchReport }) {
  const findings = Array.isArray(data?.key_findings) ? data.key_findings : []
  const patterns = Array.isArray(data?.emerging_patterns) ? data.emerging_patterns : []
  const perfInsights = Array.isArray(data?.performance_insights) ? data.performance_insights : []
  const recommendations = Array.isArray(data?.actionable_recommendations) ? data.actionable_recommendations : []
  const sources = Array.isArray(data?.sources) ? data.sources : []

  return (
    <div className="space-y-4">
      {/* Executive Summary */}
      <CollapsibleSection title="Executive Summary" icon={<FiBookOpen className="h-5 w-5" />} defaultOpen>
        <div className="space-y-3">
          {data?.research_topic && (
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-mono">TOPIC</span>
              <span className="text-sm font-medium">{data.research_topic}</span>
              {data?.focus_area && (
                <Badge variant="outline" className="text-xs ml-2">{data.focus_area}</Badge>
              )}
            </div>
          )}
          <div className="text-sm leading-relaxed text-foreground/90">
            {renderMarkdown(data?.executive_summary ?? '')}
          </div>
        </div>
      </CollapsibleSection>

      {/* Key Findings */}
      <CollapsibleSection title="Key Findings" icon={<FiTarget className="h-5 w-5" />} count={findings.length} defaultOpen>
        <div className="space-y-3">
          {findings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No key findings available.</p>
          ) : (
            findings.map((finding, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-secondary/30 border border-border/50 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-semibold tracking-tight">{finding?.title ?? 'Untitled'}</h4>
                  {finding?.confidence && (
                    <Badge variant="outline" className="text-xs shrink-0 border-primary/40 text-primary">
                      {finding.confidence}
                    </Badge>
                  )}
                </div>
                <div className="text-sm text-foreground/80 leading-relaxed">
                  {renderMarkdown(finding?.detail ?? '')}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {Array.isArray(finding?.tags) && finding.tags.map((tag, tIdx) => (
                    <Badge key={tIdx} variant="outline" className={`text-xs border ${getTagColor(tag)}`}>
                      {tag}
                    </Badge>
                  ))}
                </div>
                {finding?.source && isUrl(finding.source) && (
                  <a
                    href={finding.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors mt-1"
                  >
                    <FiExternalLink className="h-3 w-3" />
                    Source
                  </a>
                )}
                {finding?.source && !isUrl(finding.source) && (
                  <span className="text-xs text-muted-foreground mt-1 font-mono">{finding.source}</span>
                )}
              </div>
            ))
          )}
        </div>
      </CollapsibleSection>

      {/* Emerging Patterns */}
      <CollapsibleSection title="Emerging Patterns" icon={<FiTrendingUp className="h-5 w-5" />} count={patterns.length} defaultOpen>
        <div className="space-y-3">
          {patterns.length === 0 ? (
            <p className="text-sm text-muted-foreground">No emerging patterns identified.</p>
          ) : (
            patterns.map((pattern, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-secondary/30 border border-border/50 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-semibold tracking-tight">{pattern?.pattern_name ?? 'Unknown'}</h4>
                  {pattern?.adoption_level && (
                    <Badge variant="outline" className="text-xs shrink-0 border-cyan-400/40 text-cyan-300">
                      {pattern.adoption_level}
                    </Badge>
                  )}
                </div>
                <div className="text-sm text-foreground/80 leading-relaxed">
                  {renderMarkdown(pattern?.description ?? '')}
                </div>
                {pattern?.relevance && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground font-mono">RELEVANCE</span>
                    <span className="text-xs font-medium">{pattern.relevance}</span>
                  </div>
                )}
                {pattern?.source && isUrl(pattern.source) && (
                  <a
                    href={pattern.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors mt-1"
                  >
                    <FiExternalLink className="h-3 w-3" />
                    Source
                  </a>
                )}
                {pattern?.source && !isUrl(pattern.source) && (
                  <span className="text-xs text-muted-foreground mt-1 font-mono">{pattern.source}</span>
                )}
              </div>
            ))
          )}
        </div>
      </CollapsibleSection>

      {/* Performance Insights */}
      <CollapsibleSection title="Performance Insights" icon={<FiActivity className="h-5 w-5" />} count={perfInsights.length} defaultOpen>
        <div className="space-y-3">
          {perfInsights.length === 0 ? (
            <p className="text-sm text-muted-foreground">No performance insights available.</p>
          ) : (
            perfInsights.map((perf, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-secondary/30 border border-border/50 space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs border-cyan-400/40 text-cyan-300 font-mono">{perf?.metric ?? 'Metric'}</Badge>
                </div>
                <div className="text-sm text-foreground/80 leading-relaxed">
                  {renderMarkdown(perf?.insight ?? '')}
                </div>
                {perf?.recommendation && (
                  <div className="p-3 rounded-md bg-primary/5 border border-primary/20">
                    <div className="flex items-center gap-2 mb-1">
                      <FiZap className="h-3 w-3 text-primary" />
                      <span className="text-xs font-semibold text-primary">Recommendation</span>
                    </div>
                    <p className="text-xs text-foreground/80 leading-relaxed">{perf.recommendation}</p>
                  </div>
                )}
                {perf?.source && isUrl(perf.source) && (
                  <a
                    href={perf.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                  >
                    <FiExternalLink className="h-3 w-3" />
                    Source
                  </a>
                )}
                {perf?.source && !isUrl(perf.source) && (
                  <span className="text-xs text-muted-foreground font-mono">{perf.source}</span>
                )}
              </div>
            ))
          )}
        </div>
      </CollapsibleSection>

      {/* Actionable Recommendations */}
      <CollapsibleSection title="Actionable Recommendations" icon={<FiLayers className="h-5 w-5" />} count={recommendations.length} defaultOpen>
        <div className="space-y-3">
          {recommendations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recommendations available.</p>
          ) : (
            recommendations.map((rec, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-secondary/30 border border-border/50 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold tracking-tight flex-1">{rec?.recommendation ?? ''}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    {rec?.priority && (
                      <Badge variant="outline" className={`text-xs border ${getPriorityColor(rec.priority)}`}>
                        {rec.priority}
                      </Badge>
                    )}
                    {rec?.effort && (
                      <span className="text-xs text-muted-foreground font-mono" title={`Effort: ${rec.effort}`}>
                        {getEffortIndicator(rec.effort)}
                      </span>
                    )}
                  </div>
                </div>
                {rec?.rationale && (
                  <div className="text-sm text-foreground/70 leading-relaxed">
                    {renderMarkdown(rec.rationale)}
                  </div>
                )}
                {rec?.effort && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono">EFFORT</span>
                    <span className="text-xs">{rec.effort}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CollapsibleSection>

      {/* Sources */}
      <CollapsibleSection title="Sources" icon={<FiExternalLink className="h-5 w-5" />} count={sources.length} defaultOpen={false}>
        <div className="space-y-2">
          {sources.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sources listed.</p>
          ) : (
            sources.map((source, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-mono w-6 shrink-0">{idx + 1}.</span>
                {isUrl(source) ? (
                  <a
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:text-primary/80 transition-colors truncate underline underline-offset-2"
                  >
                    {source}
                  </a>
                ) : (
                  <span className="text-sm text-foreground/80 truncate">{source}</span>
                )}
              </div>
            ))
          )}
        </div>
      </CollapsibleSection>
    </div>
  )
}

// ---- History View ----
function HistoryView({
  reports,
  onSelect,
  onDelete,
}: {
  reports: SavedReport[]
  onSelect: (report: SavedReport) => void
  onDelete: (id: string) => void
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterFocus, setFilterFocus] = useState('all')

  const filtered = reports.filter((r) => {
    const matchSearch = searchTerm === '' || (r?.topic ?? '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchFocus = filterFocus === 'all' || (r?.focusArea ?? '').toLowerCase() === filterFocus.toLowerCase()
    return matchSearch && matchFocus
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search reports by topic..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-secondary/50 border-border"
          />
        </div>
        <Select value={filterFocus} onValueChange={setFilterFocus}>
          <SelectTrigger className="w-full sm:w-44 bg-secondary/50 border-border">
            <FiFilter className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Focus Areas</SelectItem>
            <SelectItem value="general">General</SelectItem>
            <SelectItem value="emerging patterns">Emerging Patterns</SelectItem>
            <SelectItem value="performance metrics">Performance Metrics</SelectItem>
            <SelectItem value="architecture">Architecture</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card className="bg-card border border-border shadow-[0_4px_24px_rgba(139,92,246,0.08)]">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FiFileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {reports.length === 0 ? 'No reports yet' : 'No matching reports'}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {reports.length === 0
                ? 'Generate your first Apigee research report from the Dashboard to see it here.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((report) => {
            const summarySnippet = (report?.data?.executive_summary ?? '').slice(0, 140)
            return (
              <Card
                key={report.id}
                className="bg-card border border-border shadow-[0_4px_24px_rgba(139,92,246,0.08)] hover:border-primary/40 transition-colors cursor-pointer group"
                onClick={() => onSelect(report)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold tracking-tight truncate">{report?.topic ?? 'Untitled'}</h4>
                        <Badge variant="outline" className="text-xs shrink-0">{report?.focusArea ?? 'General'}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        <FiClock className="inline h-3 w-3 mr-1" />
                        {report?.date ?? ''}
                      </p>
                      {summarySnippet && (
                        <p className="text-xs text-foreground/60 line-clamp-2">{summarySnippet}{(report?.data?.executive_summary?.length ?? 0) > 140 ? '...' : ''}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive shrink-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(report.id)
                      }}
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ---- Agent Status Bar ----
function AgentStatusBar({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="bg-card border border-border">
      <CardContent className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <FiShield className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold tracking-tight">Agent Network</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {AGENTS.map((agent) => {
            const isActive = activeAgentId === agent.id
            return (
              <div key={agent.id} className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isActive ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground/40'}`} />
                <span className={`text-xs ${isActive ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                  {agent.name}
                </span>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">{agent.role}</Badge>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ---- Main Page ----
export default function Page() {
  // Navigation
  const [currentView, setCurrentView] = useState<'dashboard' | 'history'>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Research input
  const [topic, setTopic] = useState('')
  const [focusArea, setFocusArea] = useState('General')

  // Report state
  const [reportData, setReportData] = useState<ResearchReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [copySuccess, setCopySuccess] = useState(false)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // History
  const [savedReports, setSavedReports] = useState<SavedReport[]>([])

  // Load reports from localStorage on mount
  useEffect(() => {
    setSavedReports(loadReports())
  }, [])

  const displayData = showSample && !reportData && !loading ? SAMPLE_REPORT : reportData

  // Generate report
  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError(null)
    setReportData(null)
    setActiveAgentId(MANAGER_AGENT_ID)

    const message = focusArea === 'General'
      ? topic.trim()
      : `Research topic: ${topic.trim()}. Focus area: ${focusArea}.`

    const result = await callAIAgent(message, MANAGER_AGENT_ID)
    setActiveAgentId(null)
    setLoading(false)

    if (result?.success) {
      const data = result?.response?.result as ResearchReport
      setReportData(data)

      // Save to history
      const newReport: SavedReport = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        topic: data?.research_topic ?? topic.trim(),
        focusArea: data?.focus_area ?? focusArea,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        data,
      }
      const updated = [newReport, ...loadReports()]
      saveReports(updated)
      setSavedReports(updated)
    } else {
      setError(result?.error ?? 'Failed to generate report. Please try again.')
    }
  }, [topic, focusArea])

  // Copy report
  const handleCopy = useCallback(async () => {
    if (!displayData) return
    try {
      await navigator.clipboard.writeText(generateReportText(displayData))
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch {
      // fallback: ignore
    }
  }, [displayData])

  // Delete report
  const handleDeleteReport = useCallback((id: string) => {
    const updated = savedReports.filter((r) => r.id !== id)
    saveReports(updated)
    setSavedReports(updated)
  }, [savedReports])

  // View saved report
  const handleSelectReport = useCallback((report: SavedReport) => {
    setReportData(report.data)
    setCurrentView('dashboard')
    setShowSample(false)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-72' : 'w-0'} shrink-0 transition-all duration-300 overflow-hidden border-r border-border bg-[hsl(231,18%,12%)]`}>
          <div className="flex flex-col h-screen w-72">
            {/* Sidebar Header */}
            <div className="p-4 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <FiZap className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h1 className="text-sm font-bold tracking-tight">Apigee Insights</h1>
                  <p className="text-[10px] text-muted-foreground font-mono">Developer Research Agent</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="p-3 space-y-1">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${currentView === 'dashboard' ? 'bg-primary/15 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}
              >
                <FiHome className="h-4 w-4" />
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('history')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${currentView === 'history' ? 'bg-primary/15 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}
              >
                <FiFileText className="h-4 w-4" />
                Report History
                {savedReports.length > 0 && (
                  <Badge variant="secondary" className="ml-auto text-[10px] h-5">{savedReports.length}</Badge>
                )}
              </button>
            </nav>

            <Separator className="mx-3" />

            {/* Recent Reports in Sidebar */}
            <div className="flex-1 overflow-hidden flex flex-col p-3">
              <h3 className="text-xs font-semibold text-muted-foreground mb-2 px-1 tracking-wider uppercase">Recent Reports</h3>
              <ScrollArea className="flex-1">
                <div className="space-y-1 pr-2">
                  {savedReports.length === 0 ? (
                    <p className="text-xs text-muted-foreground/60 px-1 py-4">No reports generated yet.</p>
                  ) : (
                    savedReports.slice(0, 10).map((report) => (
                      <button
                        key={report.id}
                        onClick={() => handleSelectReport(report)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-secondary/50 transition-colors group"
                      >
                        <p className="text-xs font-medium truncate group-hover:text-primary transition-colors">{report?.topic ?? 'Untitled'}</p>
                        <p className="text-[10px] text-muted-foreground/60 mt-0.5">{report?.date ?? ''}</p>
                      </button>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {sidebarOpen ? <FiChevronLeft className="h-4 w-4" /> : <FiMenu className="h-4 w-4" />}
                </Button>
                <h2 className="text-lg font-bold tracking-tight font-sans">
                  {currentView === 'dashboard' ? 'Research Dashboard' : 'Report History'}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={showSample}
                  onCheckedChange={setShowSample}
                />
              </div>
            </div>
          </header>

          {/* Main Body */}
          <ScrollArea className="flex-1">
            <div className="max-w-4xl mx-auto p-6 space-y-6">
              {currentView === 'dashboard' ? (
                <>
                  {/* Research Input Section */}
                  <Card className="bg-card border border-border shadow-[0_4px_24px_rgba(139,92,246,0.08)]">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                        <FiSearch className="h-4 w-4 text-primary" />
                        Research Query
                      </CardTitle>
                      <CardDescription className="text-xs text-muted-foreground">
                        Enter an Apigee topic to generate a comprehensive insights report powered by AI research agents.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1">
                          <Input
                            placeholder="e.g., Apigee X rate limiting best practices"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !loading && topic.trim()) handleGenerate()
                            }}
                            className="bg-secondary/50 border-border placeholder:text-muted-foreground/50"
                            disabled={loading}
                          />
                        </div>
                        <Select value={focusArea} onValueChange={setFocusArea}>
                          <SelectTrigger className="w-full sm:w-48 bg-secondary/50 border-border">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Emerging Patterns">Emerging Patterns</SelectItem>
                            <SelectItem value="Performance Metrics">Performance Metrics</SelectItem>
                            <SelectItem value="Architecture">Architecture</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          onClick={handleGenerate}
                          disabled={loading || !topic.trim()}
                          className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium shadow-lg shadow-primary/20"
                        >
                          {loading ? (
                            <>
                              <FiActivity className="h-4 w-4 mr-2 animate-spin" />
                              Researching...
                            </>
                          ) : (
                            <>
                              <FiZap className="h-4 w-4 mr-2" />
                              Generate Report
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Error State */}
                  {error && (
                    <Card className="bg-destructive/10 border border-destructive/30">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FiAlertTriangle className="h-5 w-5 text-destructive shrink-0" />
                          <p className="text-sm text-destructive">{error}</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleGenerate}
                          className="border-destructive/40 text-destructive hover:bg-destructive/10 shrink-0"
                        >
                          Retry
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  {/* Loading Skeleton */}
                  {loading && <ReportSkeleton />}

                  {/* Report Output */}
                  {!loading && displayData && (
                    <div className="space-y-4">
                      {/* Report Header Actions */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FiFileText className="h-4 w-4 text-primary" />
                          <span className="text-sm font-semibold tracking-tight">Insights Report</span>
                          {showSample && !reportData && (
                            <Badge variant="outline" className="text-[10px] border-orange-500/40 text-orange-400">Sample</Badge>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleCopy}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <FiCopy className="h-4 w-4 mr-1" />
                          {copySuccess ? 'Copied' : 'Copy'}
                        </Button>
                      </div>

                      <ReportDisplay data={displayData} />
                    </div>
                  )}

                  {/* Empty State */}
                  {!loading && !displayData && !error && (
                    <Card className="bg-card border border-border shadow-[0_4px_24px_rgba(139,92,246,0.08)]">
                      <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                          <FiSearch className="h-8 w-8 text-primary/60" />
                        </div>
                        <h3 className="text-lg font-semibold tracking-tight mb-2">Ready to Research</h3>
                        <p className="text-sm text-muted-foreground max-w-md mb-4">
                          Enter an Apigee topic above to generate a comprehensive insights report. The AI agents will search documentation, community forums, and blogs to compile findings.
                        </p>
                        <p className="text-xs text-muted-foreground/60">
                          Toggle &quot;Sample Data&quot; in the header to preview a sample report.
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Agent Status */}
                  <AgentStatusBar activeAgentId={activeAgentId} />
                </>
              ) : (
                /* History View */
                <HistoryView
                  reports={savedReports}
                  onSelect={handleSelectReport}
                  onDelete={handleDeleteReport}
                />
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </ErrorBoundary>
  )
}
