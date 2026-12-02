import type {
  RegistroFormData,
  TemplateOption,
} from "@/lib/registro/constants";

interface StepTemplateSelectProps {
  form: RegistroFormData;
  templates: TemplateOption[];
  onSelectTemplate: (templateId: string) => void;
}

export function StepTemplateSelect({
  form,
  templates,
  onSelectTemplate,
}: StepTemplateSelectProps) {
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-white">Elegí tu diseño</h1>

      <p className="text-slate-400">
        Templates para:{" "}
        <b className="text-emerald-400">{form.category || "Tu categoría"}</b>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {templates.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelectTemplate(t.id)}
            className={`relative w-full text-left border-2 rounded-xl overflow-hidden transition-all ${
              form.template === t.id
                ? "border-emerald-500 bg-[#1a1e26]"
                : "border-slate-700 hover:border-slate-500 bg-[#15181e]"
            }`}
          >
            <div className={`h-32 p-4 flex flex-col ${t.color}`}>
              <div className="flex justify-between items-center mb-2">
                <div className={`font-bold text-sm truncate ${t.textColor}`}>
                  {form.name || "Mi Tienda"}
                </div>
                <div
                  className={`w-6 h-1 rounded-full opacity-50 ${t.textColor.replace(
                    "text-",
                    "bg-"
                  )}`}
                />
              </div>

              <div className={`text-[10px] opacity-70 mb-2 ${t.textColor}`}>
                Productos
              </div>

              <div className="flex gap-2 mt-auto">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={`w-8 h-8 rounded opacity-20 ${t.textColor.replace(
                      "text-",
                      "bg-"
                    )}`}
                  />
                ))}
              </div>
            </div>

            <div className="p-3 text-center border-t border-slate-700/50 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-300">
                {t.name}
              </span>
              {form.template === t.id && (
                <span className="text-emerald-500 text-xs font-bold">✓</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}