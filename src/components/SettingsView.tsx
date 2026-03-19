import type { Config } from "../llm";

interface SettingsViewProps {
  config: Config;
  setConfig: (c: Config) => void;
  onSave: () => void;
}

export function SettingsView({ config, setConfig, onSave }: SettingsViewProps) {
  return (
    <div className="flex-1 overflow-y-auto p-8 md:p-12 max-w-2xl mx-auto w-full">
      <h2 className="text-3xl font-bold mb-8 text-[#E8E4F0]">模型设置</h2>
      <div className="space-y-6 bg-[#1E1B2E] p-8 rounded-3xl border border-[#2E2A4A]">
        {["API Key", "Base URL", "模型名称"].map((label, idx) => (
          <div key={label}>
            <label className="block text-sm font-semibold text-[#9B95A8] mb-2">
              {label}
            </label>
            <input
              type={idx === 0 ? "password" : "text"}
              className="w-full bg-[#262240] border border-[#2E2A4A] rounded-xl p-4 text-[#E8E4F0] placeholder:text-[#6B6580] focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 outline-none transition-all"
              placeholder={
                idx === 0
                  ? "sk-..."
                  : idx === 1
                    ? "https://api.openai.com/v1"
                    : "gpt-4o"
              }
              value={
                idx === 0
                  ? config.apiKey
                  : idx === 1
                    ? config.baseUrl
                    : config.model
              }
              onChange={(e) => {
                const val = e.target.value;
                if (idx === 0) setConfig({ ...config, apiKey: val });
                else if (idx === 1) setConfig({ ...config, baseUrl: val });
                else setConfig({ ...config, model: val });
              }}
            />
          </div>
        ))}
        <button
          onClick={onSave}
          className="w-full bg-violet-500 text-white py-4 rounded-2xl font-bold hover:bg-violet-600 transition-all shadow-lg shadow-violet-500/20 active:scale-95"
        >
          保存并开始学习
        </button>
      </div>
    </div>
  );
}
