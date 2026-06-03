import {
    Injectable,
    DockerService,
    ProxyService
} from "@wocker/core";
import {LlmProviderContract} from "../types/LlmProviderContract";
import {LlmConfig} from "../makes/LlmConfig";


@Injectable()
export class OllamaProvider extends LlmProviderContract {
    public constructor(
        protected readonly dockerService: DockerService,
        protected readonly proxyService: ProxyService
    ) {
        super();
    }

    public async init(config: LlmConfig): Promise<void> {
        if(!await this.dockerService.hasVolume(config.volume)) {
            await this.dockerService.createVolume(config.volume);
        }
    }

    public async start(config: LlmConfig): Promise<void> {
        let container = await this.dockerService.getContainer(config.containerName);

        if(!container) {
            await this.init(config);

            container = await this.dockerService.createContainer({
                name: config.containerName,
                image: "ollama/ollama:latest",
                env: {
                    VIRTUAL_HOST: config.containerName,
                    VIRTUAL_PORT: "80",
                    OLLAMA_HOST: "0.0.0.0:80"
                },
                volumes: [
                    `${config.volume}:/root/.ollama`
                ]
            });
        }

        const {
            State: {
                Running
            }
        } = await container.inspect();

        if(!Running) {
            await container.start();
            await this.proxyService.start();
        }
    }

    public async stop(config: LlmConfig): Promise<void> {
        await this.dockerService.removeContainer(config.containerName);
    }

    public async logs(config: LlmConfig): Promise<void> {
        await this.dockerService.logs(config.containerName);
    }

    public async listModels(config: LlmConfig): Promise<any[]> {
        await this.dockerService.exec(config.containerName, {
            cmd: ["ollama", "list"],
            tty: true
        });
        return []; // Ollama outputs to tty, we don't parse it here yet as per original service
    }

    public async pullModel(config: LlmConfig, model: string): Promise<void> {
        await this.dockerService.exec(config.containerName, {
            cmd: ["ollama", "pull", model],
            tty: true
        });
    }

    public async runModel(config: LlmConfig, model: string): Promise<void> {
        await this.dockerService.exec(config.containerName, {
            cmd: ["ollama", "run", model],
            tty: true
        });
    }

    public async rmModel(config: LlmConfig, model: string): Promise<void> {
        await this.dockerService.exec(config.containerName, {
            cmd: ["ollama", "rm", model],
            tty: true
        });
    }
}
