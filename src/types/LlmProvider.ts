enum LlmProviderEnum {
    // LM_STUDIO = "lm-studio",
    OLLAMA = "ollama"
}

export type LlmProvider = LlmProviderEnum;

export const LlmProvider = Object.assign({}, LlmProviderEnum, {
    values: () => {
        return Object.values(LlmProviderEnum);
    },
    label: (provider: LlmProviderEnum) => {
        switch(provider) {
            // case LlmProviderEnum.LM_STUDIO:
            //     return "LM Studio";

            case LlmProviderEnum.OLLAMA:
                return "Ollama";
        }
    },
    options: () => {
        return LlmProvider.values().map((provider) => {
            return {
                label: LlmProvider.label(provider),
                value: provider
            };
        });
    }
});
