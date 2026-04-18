import { Command } from "commander";
import fs from "fs";
import path from "path";
import kleur from "kleur";
import { getApiKey } from "../core/auth";

export const initCommand = new Command("init")
    .description("Initialize Sift configuration for the current project")
    .option("-f, --force", "Overwrite existing sift.config.json")
    .action((options) => {
        const configPath = path.resolve(process.cwd(), "sift.config.json");

        if (fs.existsSync(configPath) && !options.force) {
            console.warn(kleur.yellow(`\n[!] sift.config.json already exists.`));
            console.warn(kleur.yellow("    Use --force to overwrite it with defaults.\n"));
            process.exit(0);
        }

        const defaultConfig = {
            $schema: "https://raw.githubusercontent.com/yugankdas/sift/main/schema.json",
            mode: "normal",
            minimumSeverity: "low",
            enabledCritics: ["summary", "risk", "hallucination", "simplification"],
            ignore: ["node_modules", "dist", ".git"]
        };

        try {
            fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2), "utf-8");
            console.log(kleur.green("\n✅ Successfully initialized Sift!"));
            console.log(`   Created: ${kleur.cyan("sift.config.json")}\n`);

            // Check if authenticated
            const apiKey = getApiKey();
            if (!apiKey) {
                console.log(kleur.yellow("⚠️  Note: You haven't authenticated globally yet."));
                console.log("   To enable AI autopsies, run: " + kleur.cyan("sift auth <key>") + "\n");
            }

            console.log("You're ready to start. Run " + kleur.cyan("sift tui") + " to launch the cockpit.\n");
        } catch (error) {
            console.error(kleur.red(`\n❌ Failed to initialize Sift: ${error instanceof Error ? error.message : String(error)}\n`));
            process.exit(1);
        }
    });
