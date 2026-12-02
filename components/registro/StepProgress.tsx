interface StepProgressProps {
  step: number;
  totalSteps: number;
}

export function StepProgress({ step, totalSteps }: StepProgressProps) {
  const percentage = Math.round((step / totalSteps) * 100);

  return (
    <div className="mb-8">
      <div className="flex justify-between mb-2 text-sm font-medium text-slate-400">
        <span>
          Paso {step} de {totalSteps}
        </span>
        <span>{percentage}%</span>
      </div>

      <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
        <div
          className="h-2 bg-emerald-500 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}