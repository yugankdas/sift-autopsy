import { Command } from "commander";
import { saveApiKey, getApiKey } from "../core/auth";
import kleur from "kleur";

export const authCommand = new Command("auth")
    .description("Authenticate Sift or check current status")
    .argument("[key]", "Your Groq API key (starts with gsk_)")
    .action((key: string | undefined) => {
        if (!key) {
            // View mode
            const existingKey = getApiKey();
            if (existingKey) {
                const masked = existingKey.length > 8 
                    ? `${existingKey.slice(0, 4)}...${existingKey.slice(-4)}`
                    : "****";
                console.log(kleur.green("\n✅ Sift is authenticated."));
                console.log(`   Current Key: ${kleur.cyan(masked)}`);
                console.log(kleur.gray("   Stored in ~/.siftcfg\n"));
            } else {
                console.log(kleur.yellow("\n⚠️  Sift is not authenticated."));
                console.log("   Run " + kleur.cyan("sift auth <your-key>") + " to get started.\n");
            }
            return;
        }

        // Save mode
        if (!key.startsWith("gsk_")) {

            console.warn(kleur.yellow("\n[!] Warning: This doesn't look like a standard Groq API key."));
            console.warn(kleur.yellow("    Standard keys typically start with 'gsk_'.\n"));
        }

        try {
            saveApiKey(key);
            console.log(kleur.green("\n✅ Successfully authenticated!"));
            console.log(kleur.gray("   Key saved to ~/.siftcfg\n"));
            console.log("You can now run " + kleur.cyan("sift review --llm") + " without manually setting environment variables.\n");
        } catch (error) {
            console.error(kleur.red(`\n❌ Failed to save authentication key: ${error instanceof Error ? error.message : String(error)}\n`));
            process.exit(1);
        }
    });
