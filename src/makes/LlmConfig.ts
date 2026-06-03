import {LlmProvider} from "../types/LlmProvider";


export class LlmConfig {
    public name: string;
    public provider: LlmProvider;
    public volume: string;

    public constructor(params: LlmConfig.Params) {
        const {
            name,
            provider,
            volume = `wocker-llm-${name}`
        } = params;

        this.name = name;
        this.provider = provider;
        this.volume = volume;
    }

    public get containerName(): string {
        return `wocker-llm-${this.name}.ws`;
    }

    public toObject(): Required<LlmConfig.Params> {
        return {
            name: this.name,
            provider: this.provider,
            volume: this.volume
        };
    }
}

export namespace LlmConfig {
    export type Params = {
        name: string;
        provider: LlmProvider;
        volume?: string;
    };
}
