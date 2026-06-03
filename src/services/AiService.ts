import {
    Injectable,
    PluginConfigService,
    DockerService
} from "@wocker/core";
import {promptConfirm, promptInput, promptSelect} from "@wocker/prompts";
import CliTable from "cli-table3";
import {AiPluginConfig} from "../makes/AiPluginConfig";
import {LlmConfig} from "../makes/LlmConfig";
import {LlmProvider} from "../types/LlmProvider";
import {LlmProviderContract} from "../types/LlmProviderContract";
import {OllamaProvider} from "../providers/OllamaProvider";


@Injectable()
export class AiService {
    protected _config?: AiPluginConfig;

    public constructor(
        protected readonly pluginConfigService: PluginConfigService,
        protected readonly dockerService: DockerService,
        protected readonly ollamaProvider: OllamaProvider
    ) {}

    public get config() {
        if(!this._config) {
            this._config = this.pluginConfigService.getConfig(AiPluginConfig);
        }

        return this._config;
    }

    protected getProvider(provider: LlmProvider): LlmProviderContract {
        switch (provider) {
            case LlmProvider.OLLAMA:
                return this.ollamaProvider;

            default:
                throw new Error(`Unknown provider: ${provider}`);
        }
    }

    public async create(params: Partial<LlmConfig.Params>) {
        let {
            name,
            provider,
            volume = `wocker-llm-${name}`
        } = params;

        if(!name) {
            name = await promptInput({
                type: "text",
                message: "LLM name",
                required: true,
                validate: (value) => {
                    if(!value) {
                        return "Name is required";
                    }

                    if(this.config.hasLlm(value)) {
                        return "LLM already exists";
                    }

                    return true;
                }
            });
        }

        if(!provider) {
            provider = await promptSelect<LlmProvider>({
                message: "Select provider",
                options: LlmProvider.options()
            });
        }

        const llm = new LlmConfig({
            name,
            provider,
            volume
        });

        this.config.llms.push(llm);

        if(!this.config.default) {
            this.config.default = llm.name;
        }

        this.config.save();

        console.info(`LLM "${name}" created with provider "${LlmProvider.label(provider)}"`);
    }

    public async start(name?: string, restart?: boolean) {
        const llm = this.config.llm(name),
              provider = this.getProvider(llm.provider);

        console.info(`Starting LLM "${llm.name}"...`);

        await provider.start(llm, restart);

        console.info(`LLM "${llm.name}" started`);
    }

    public async stop(name?: string) {
        const llm = this.config.llm(name),
              provider = this.getProvider(llm.provider);

        console.info(`Stopping LLM "${llm.name}"...`);

        await provider.stop(llm);

        console.info(`LLM "${llm.name}" stopped`);
    }

    public async destroy(name?: string, yes?: boolean, force?: boolean) {
        const llm = this.config.llm(name);

        if(!force && llm.name === this.config.default) {
            throw new Error(`Can't destroy default llm service`)
        }

        if(!yes) {
            const confirm = await promptConfirm({
                message: `Are you sure you want to delete the "${llm.name}" llm service? This action cannot be undone and all data will be lost.`,
                default: false
            });

            if(!confirm) {
                throw new Error("Aborted");
            }
        }

        if(!this.pluginConfigService.isVersionGTE("1.0.19")) {
            throw new Error("Please update wocker for using volume storage");
        }

        await this.stop(name);

        if(await this.dockerService.hasVolume(llm.volume)) {
            await this.dockerService.rmVolume(llm.volume);
        }

        this.config.llms = this.config.llms.filter(l => l.name !== name);

        if(this.config.default === name) {
            delete this.config.default;
        }

        this.config.save();

        console.info(`LLM "${name}" destroyed`);
    }

    public async ls() {
        const table = new CliTable({
            head: ["Name", "Provider", "Default"]
        });

        for(const llm of this.config.llms) {
            table.push([
                llm.name,
                LlmProvider.label(llm.provider),
                this.config.default === llm.name ? "*" : ""
            ]);
        }

        console.info(table.toString());
    }

    public async use(name?: string) {
        if(!name) {
            const llm = this.config.llm();

            return llm.name;
        }

        const llm = this.config.llm(name);

        this.config.default = llm.name;
        this.config.save();

        console.info(`LLM "${llm.name}" is now default`);
    }

    public async logs(name?: string) {
        const llm = this.config.llm(name),
              provider = this.getProvider(llm.provider);

        await provider.logs(llm);
    }

    public async listModels(name?: string) {
        const llm = this.config.llm(name),
              provider = this.getProvider(llm.provider);

        await provider.listModels(llm);
    }

    public async pullModel(model: string, name?: string) {
        const llm = this.config.llm(name),
              provider = this.getProvider(llm.provider);

        console.info(`Pulling model "${model}"...`);

        await provider.pullModel(llm, model);
    }

    public async runModel(model: string, name?: string) {
        const llm = this.config.llm(name),
              provider = this.getProvider(llm.provider);

        await provider.runModel(llm, model);
    }

    public async rmModel(model: string, name?: string) {
        const llm = this.config.llm(name),
              provider = this.getProvider(llm.provider);

        console.info(`Removing model "${model}"...`);

        await provider.rmModel(llm, model);
    }
}
