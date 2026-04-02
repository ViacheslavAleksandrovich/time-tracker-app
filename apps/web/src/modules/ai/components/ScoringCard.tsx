import { useState } from 'react';

import { Award, ChevronDown, ChevronUp, Info } from 'lucide-react';

import { cn } from '@lib/utils';

import type { CandidateScore, ScoringResponse, ScoringWeightModel } from '../types/scoring.types';
import { CandidateCardSkeleton } from './scoring/CandidateCardSkeleton';
import { EmployedTimeBar } from './scoring/EmployedTimeBar';
import { ProjectsList } from './scoring/ProjectsList';
import { RiskBadge } from './scoring/RiskBadge';
import { ScoringEmptyState } from './scoring/ScoringEmptyState';
import { SkillChips } from './scoring/SkillChips';

const SCORE_MEDAL: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

const scoreColor = (score: number): string => {
  if (score >= 80) return 'text-green-600 dark:text-green-400';
  if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
  if (score >= 40) return 'text-orange-500 dark:text-orange-400';
  return 'text-red-600 dark:text-red-400';
};

const totalScoreBgColor = (score: number): string => {
  if (score >= 80) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
  if (score >= 50)
    return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
  return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
};

const ScoreBar = ({ score, className }: { score: number; className?: string }) => (
  <div className={cn('bg-muted h-1.5 w-full rounded-full', className)}>
    <div
      className={cn(
        'h-1.5 rounded-full transition-all',
        score >= 80
          ? 'bg-green-500'
          : score >= 60
            ? 'bg-yellow-400'
            : score >= 40
              ? 'bg-orange-400'
              : 'bg-red-500'
      )}
      style={{ width: `${score}%` }}
    />
  </div>
);

interface CriterionRowProps {
  label: string;
  score: number;
  explanation: string;
  weight: number;
}

const CriterionRow = ({ label, score, explanation, weight }: CriterionRowProps) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs">
      <span className="text-muted-foreground">
        {label} <span className="opacity-60">({Math.round(weight * 100)}%)</span>
      </span>
      <span className={cn('font-semibold', scoreColor(score))}>{score}/100</span>
    </div>
    <ScoreBar score={score} />
    <p className="text-muted-foreground text-xs leading-relaxed">{explanation}</p>
  </div>
);

interface CandidateCardProps {
  candidate: CandidateScore;
  weights: ScoringWeightModel;
  isRecommended: boolean;
}

const CandidateCard = ({ candidate, weights, isRecommended }: CandidateCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const { criteria } = candidate;
  const medal = SCORE_MEDAL[candidate.rank];
  const isUnavailable = criteria.availability.score === 0;

  return (
    <div
      className={cn(
        'bg-card rounded-xl border transition-shadow',
        isRecommended ? 'border-primary/40 shadow-md' : 'border-border'
      )}
    >
      <div
        className="flex cursor-pointer items-center gap-3 px-4 py-3"
        onClick={() => setExpanded(v => !v)}
        role="button"
        aria-expanded={expanded}
      >
        <div className="flex w-6 shrink-0 items-center justify-center">
          {medal ? (
            <span className="text-base">{medal}</span>
          ) : (
            <span className="text-muted-foreground text-xs font-bold">#{candidate.rank}</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-semibold">{candidate.name}</span>
            {isRecommended && (
              <span className="bg-primary/10 text-primary rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                Recommended
              </span>
            )}

            {isUnavailable && (
              <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-600 dark:bg-red-900/30 dark:text-red-400">
                No capacity
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-3">
            <ScoreBar score={candidate.totalScore} className="max-w-30" />
            <span className={cn('text-xs font-bold', scoreColor(candidate.totalScore))}>
              {candidate.totalScore}/100
            </span>
            <span className="text-muted-foreground text-xs">
              {candidate.workFormat === 'PART_TIME' ? 'Part-time' : 'Full-time'}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={cn(
              'hidden rounded-lg px-2 py-1 text-sm font-bold sm:block',
              totalScoreBgColor(candidate.totalScore)
            )}
          >
            {candidate.totalScore}/100
          </span>

          <RiskBadge
            score={criteria.riskLevel.score}
            explanation={criteria.riskLevel.explanation}
          />

          <div className="hidden gap-1 lg:flex">
            {(
              [
                ['S', criteria.skillsMatch.score],
                ['A', criteria.availability.score],
                ['D', criteria.domainExperience.score],
              ] as [string, number][]
            ).map(([key, val]) => (
              <span
                key={key}
                className={cn('text-[11px] font-semibold', scoreColor(val))}
                title={`${key}: ${val}/100`}
              >
                {key}:{val}
              </span>
            ))}
          </div>

          {expanded ? (
            <ChevronUp size={14} className="text-muted-foreground" />
          ) : (
            <ChevronDown size={14} className="text-muted-foreground" />
          )}
        </div>
      </div>

      {expanded && (
        <div className="border-border space-y-4 border-t px-4 pt-3 pb-4">
          {candidate.employedTime && (
            <EmployedTimeBar
              total={candidate.employedTime.total}
              format={candidate.employedTime.format}
            />
          )}

          <div className="border-border space-y-3 border-t pt-3">
            <span className="text-muted-foreground text-xs font-medium">Score Breakdown</span>
            <CriterionRow
              label="Skills Match"
              score={criteria.skillsMatch.score}
              explanation={criteria.skillsMatch.explanation}
              weight={weights.skillsMatch}
            />
            <CriterionRow
              label="Availability"
              score={criteria.availability.score}
              explanation={criteria.availability.explanation}
              weight={weights.availability}
            />
            <CriterionRow
              label="Domain Experience"
              score={criteria.domainExperience.score}
              explanation={criteria.domainExperience.explanation}
              weight={weights.domainExperience}
            />
            <CriterionRow
              label="Risk Level"
              score={criteria.riskLevel.score}
              explanation={criteria.riskLevel.explanation}
              weight={weights.riskLevel}
            />
            {candidate.tieBreaker && (
              <div className="bg-muted/60 flex gap-2 rounded-lg px-3 py-2 text-xs">
                <Info size={12} className="text-primary mt-0.5 shrink-0" />
                <span className="text-muted-foreground">{candidate.tieBreaker}</span>
              </div>
            )}
          </div>

          {(candidate.matchedSkills?.length ||
            candidate.missingSkills?.length ||
            candidate.activeProjects?.length) && (
            <div className="border-border space-y-3 border-t pt-3">
              <SkillChips
                matchedSkills={candidate.matchedSkills}
                missingSkills={candidate.missingSkills}
              />
              <ProjectsList projects={candidate.activeProjects} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface ScoringCardProps {
  data: ScoringResponse;
  isLoading?: boolean;
}

function buildTiedRanks(list: CandidateScore[]): Set<number> {
  const rankCount = new Map<number, number>();
  for (const c of list) {
    rankCount.set(c.rank, (rankCount.get(c.rank) ?? 0) + 1);
  }
  const tied = new Set<number>();
  for (const [rank, count] of rankCount) {
    if (count > 1) tied.add(rank);
  }
  return tied;
}

function buildTieMessages(candidates: CandidateScore[], tiedRanks: Set<number>): string[] {
  const messages: string[] = [];
  for (const rank of tiedRanks) {
    const group = candidates.filter(c => c.rank === rank);
    const names = group.map(c => c.name).join(' and ');
    const score = group[0].totalScore;
    const tieBreakerText = group.find(c => c.tieBreaker)?.tieBreaker;
    if (tieBreakerText) {
      messages.push(tieBreakerText);
    } else {
      messages.push(`${names} have equal scores (${score}/100). Review the breakdown to choose.`);
    }
  }
  return messages;
}

export const ScoringCard = ({ data, isLoading = false }: ScoringCardProps) => {
  const { weightModel, candidates, noResultMessage, alternativeCandidates } = data;

  if (isLoading) {
    return <CandidateCardSkeleton />;
  }

  const tiedRanks = buildTiedRanks(candidates);
  const tieMessages = buildTieMessages(candidates, tiedRanks);
  const hasUniqueLead = candidates.length > 0 && !tiedRanks.has(candidates[0].rank);

  const weightSummary = [
    `Skills ${Math.round(weightModel.skillsMatch * 100)}%`,
    `Availability ${Math.round(weightModel.availability * 100)}%`,
    `Domain ${Math.round(weightModel.domainExperience * 100)}%`,
    `Risk ${Math.round(weightModel.riskLevel * 100)}%`,
  ].join(' · ');

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Award size={15} className="text-primary shrink-0" />
        <span className="text-muted-foreground text-xs">
          Weight model: <span className="font-medium">{weightSummary}</span>
        </span>
      </div>

      {candidates.length === 0 && <ScoringEmptyState message={noResultMessage} />}

      {candidates.length > 0 && (
        <div className="space-y-2">
          {candidates.map(c => (
            <CandidateCard
              key={`${c.rank}-${c.name}`}
              candidate={c}
              weights={weightModel}
              isRecommended={hasUniqueLead && c.rank === 1}
            />
          ))}
        </div>
      )}

      {tieMessages.map(msg => (
        <div key={msg} className="bg-muted/60 flex gap-2 rounded-lg px-3 py-2 text-xs">
          <Info size={12} className="text-primary mt-0.5 shrink-0" />
          <span className="text-muted-foreground">{msg}</span>
        </div>
      ))}

      {alternativeCandidates && alternativeCandidates.length > 0 && (
        <div className="space-y-2">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Alternative candidates (partial match)
          </p>
          {alternativeCandidates.map(c => (
            <CandidateCard
              key={`alt-${c.rank}-${c.name}`}
              candidate={c}
              weights={weightModel}
              isRecommended={false}
            />
          ))}
        </div>
      )}
    </div>
  );
};
