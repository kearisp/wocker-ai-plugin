import {PluginConfig} from "@wocker/core";
import {LlmConfig} from "./LlmConfig";


type Params = {
    default?: string;
    llms?: any[] | undefined;
};

export class AiPluginConfig extends PluginConfig {
    public default?: string;
    public llms: LlmConfig[];

    public constructor(data: Params) {
        super(data);

        const {
            default: byDefault,
            llms = []
        } = data;

        this.default = byDefault;
        this.llms = Array.isArray(llms) ? llms.map(llm => new LlmConfig(llm)) : [];
    }

    public llm(name?: string, create?: boolean): LlmConfig {
        if(!name) {
            if(!this.default) {
                throw new Error("Unable to resolve LLM instance: no name provided and no default is set. Run `llm:use <name>` to configure a default LLM.");
            }

            return this.llm(this.default);
        }

        let llm = this.llms.find(l => l.name === name);

        if(!llm) {
            if(!create) {
                throw new Error(`LLM "${name}" not found`);
            }

            llm = new LlmConfig({
                name: name,
                provider: null!,
                volume: `wocker-llm-${name}`
            });

            this.llms.push(llm);
        }

        return llm;
    }

    public hasLlm(name: string) {
        return !!this.llms.find((llm) => llm.name === name);
    }

    public toObject(): Params {
        return {
            default: this.default,
            llms: this.llms.length > 0
                ? this.llms.map(llm => llm.toObject())
                : undefined
        };
    }
}
