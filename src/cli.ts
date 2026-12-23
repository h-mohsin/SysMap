#!/usr/bin/env node
import { Command } from "commander";

const program = new Command();

program
    .name("sysmap")
    .description("Map how your system's services connect")
    .version("0.0.1");

program
    .command("scan")
    .description("Scan a project and map its services")
    .argument("[path]", "project folder", ".")
    .action((path: string) => {
        console.log(`Scanning ${path}...`);
    });

program.parse();
