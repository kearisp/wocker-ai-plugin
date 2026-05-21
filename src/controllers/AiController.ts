import {
    Controller,
    Description,
    Command,
    Option,
    Param
} from "@wocker/core";
import {AiService} from "../services/AiService";
import {LlmProvider} from "../types/LlmProvider";


@Controller()
@Description("AI commands")
export class AiController {
    public constructor(
        protected readonly aiService: AiService
    ) {}

    @Command("llm:create [name]")
    public async create(
        @Param("name")
        name?: string,
        @Option("provider", "p")
        @Description("LLM provider")
        provider?: LlmProvider
    ) {
        await this.aiService.create({
            name,
            provider
        });
    }

    @Command("llm:start [name]")
    public async start(
        @Param("name")
        name?: string
    ) {
        await this.aiService.start(name);
    }

    @Command("llm:stop [name]")
    public async stop(
        @Param("name")
        name?: string
    ) {
        await this.aiService.stop(name);
    }

    @Command("llm:ls")
    public async ls() {
        await this.aiService.ls();
    }

    @Command("llm:destroy [name]")
    public async destroy(
        @Param("name")
        name: string
    ) {
        await this.aiService.destroy(name);
    }

    @Command("llm:logs [name]")
    public async logs(
        @Param("name")
        name?: string
    ) {
        await this.aiService.logs(name);
    }

    @Command("llm:use [name]")
    public async use(
        @Param("name")
        name: string
    ) {
        await this.aiService.use(name);
    }

    @Command("model:ls [name]")
    public async modelLs(
        @Param("name")
        name?: string
    ) {
        await this.aiService.listModels(name);
    }

    @Command("model:pull [model]")
    public async modelPull(
        @Param("model")
        model: string,
        @Option("name", {
            description: "LLM name",
            alias: "n"
        }) name?: string
    ) {
        await this.aiService.pullModel(model, name);
    }

    @Command("model:run [model]")
    public async modelRun(
        @Param("model")
        model: string,
        @Option("name", {
            description: "LLM name",
            alias: "n"
        }) name?: string
    ) {
        await this.aiService.runModel(model, name);
    }

    @Command("model:rm [model]")
    public async modelRm(
        @Param("model")
        model: string,
        @Option("name", {
            description: "LLM name",
            alias: "n"
        })
        name?: string
    ) {
        await this.aiService.rmModel(model, name);
    }

    @Command("model:use [model]")
    public async modelUse(
        @Param("model")
        model: string
    ) {
        console.info("model:use is not implemented yet in service");
    }
}
