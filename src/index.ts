import {Plugin, PluginConfigService} from "@wocker/core";
import {AiController} from "./controllers/AiController";
import {AiService} from "./services/AiService";
import {OllamaProvider} from "./providers/OllamaProvider";


@Plugin({
    name: "ai",
    controllers: [AiController],
    providers: [
        PluginConfigService,
        AiService,
        OllamaProvider
    ]
})
export default class AiPlugin {}
