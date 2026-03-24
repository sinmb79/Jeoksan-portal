interface DisclaimerBadgeProps {
  sourceName: string;
  standardYear: number;
  disclaimer: string;
}

export default function DisclaimerBadge({
  sourceName,
  standardYear,
  disclaimer,
}: DisclaimerBadgeProps) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-yellow-50 border border-yellow-600 text-yellow-800 cursor-help whitespace-nowrap"
      title={disclaimer}
    >
      {sourceName} · {standardYear}년
    </span>
  );
}
