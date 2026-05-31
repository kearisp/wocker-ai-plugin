import {LlmConfig} from "../makes/LlmConfig";


export abstract class LlmProviderContract {
    public abstract init(config: LlmConfig): Promise<void>;
    public abstract start(config: LlmConfig, restart?: boolean): Promise<void>;
    public abstract stop(config: LlmConfig): Promise<void>;
    public abstract logs(config: LlmConfig): Promise<void>;
    public abstract listModels(config: LlmConfig): Promise<any[]>;
    public abstract pullModel(config: LlmConfig, model: string): Promise<void>;
    public abstract runModel(config: LlmConfig, model: string): Promise<void>;
    public abstract rmModel(config: LlmConfig, model: string): Promise<void>;
}
