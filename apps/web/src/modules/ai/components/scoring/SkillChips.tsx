import { Badge } from '@ui/badge';

interface SkillChipsProps {
  matchedSkills?: string[];
  missingSkills?: string[];
}

export const SkillChips = ({ matchedSkills = [], missingSkills = [] }: SkillChipsProps) => {
  const hasSkills = matchedSkills.length > 0 || missingSkills.length > 0;

  if (!hasSkills) return null;

  return (
    <div className="space-y-1.5">
      <span className="text-muted-foreground text-xs font-medium">Skills</span>
      <div className="flex flex-wrap gap-1.5">
        {matchedSkills.map(skill => (
          <Badge
            key={skill}
            variant="outline"
            className="rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400"
          >
            {skill}
          </Badge>
        ))}
        {missingSkills.map(skill => (
          <Badge
            key={skill}
            variant="outline"
            className="rounded px-1.5 py-0.5 text-[10px] font-medium line-through opacity-50"
          >
            {skill}
          </Badge>
        ))}
      </div>
    </div>
  );
};
