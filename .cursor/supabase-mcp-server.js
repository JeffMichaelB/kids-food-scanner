#!/usr/bin/env node

/**
 * Supabase MCP Server for Cursor AI Agent
 * Enables AI agent to interact with Supabase CLI
 */

const { spawn } = require('child_process');
const path = require('path');

class SupabaseMCPServer {
  constructor() {
    this.projectRoot = process.cwd();
    this.allowedCommands = [
      'status',
      'db diff',
      'db push', 
      'db pull',
      'migration new',
      'migration up',
      'migration list',
      'functions deploy',
      'functions list',
      'functions logs',
      'secrets set',
      'secrets list',
      'projects list',
      'link',
      'unlink'
    ];
  }

  /**
   * Execute Supabase CLI command safely
   */
  async executeCommand(command, args = []) {
    return new Promise((resolve, reject) => {
      // Validate command is allowed
      if (!this.allowedCommands.includes(command)) {
        reject(new Error(`Command '${command}' is not allowed`));
        return;
      }

      const supabaseCmd = spawn('supabase', [command, ...args], {
        cwd: this.projectRoot,
        env: {
          ...process.env,
          SUPABASE_ACCESS_TOKEN: process.env.SUPABASE_ACCESS_TOKEN,
          SUPABASE_PROJECT_REF: process.env.SUPABASE_PROJECT_REF
        }
      });

      let stdout = '';
      let stderr = '';

      supabaseCmd.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      supabaseCmd.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      supabaseCmd.on('close', (code) => {
        if (code === 0) {
          resolve({
            success: true,
            output: stdout,
            command: `supabase ${command} ${args.join(' ')}`
          });
        } else {
          reject(new Error(`Command failed with code ${code}: ${stderr}`));
        }
      });
    });
  }

  /**
   * Database operations
   */
  async dbStatus() {
    return this.executeCommand('status');
  }

  async dbDiff() {
    return this.executeCommand('db', ['diff']);
  }

  async dbPush() {
    return this.executeCommand('db', ['push']);
  }

  async dbPull() {
    return this.executeCommand('db', ['pull']);
  }

  /**
   * Migration operations
   */
  async createMigration(name) {
    if (!name) {
      throw new Error('Migration name is required');
    }
    return this.executeCommand('migration', ['new', name]);
  }

  async listMigrations() {
    return this.executeCommand('migration', ['list']);
  }

  async applyMigrations() {
    return this.executeCommand('migration', ['up']);
  }

  /**
   * Function operations
   */
  async deployFunction(functionName) {
    if (!functionName) {
      throw new Error('Function name is required');
    }
    return this.executeCommand('functions', ['deploy', functionName]);
  }

  async listFunctions() {
    return this.executeCommand('functions', ['list']);
  }

  async functionLogs(functionName) {
    if (!functionName) {
      throw new Error('Function name is required');
    }
    return this.executeCommand('functions', ['logs', functionName]);
  }

  /**
   * Secrets management
   */
  async setSecret(key, value) {
    if (!key || !value) {
      throw new Error('Both key and value are required for setting secrets');
    }
    return this.executeCommand('secrets', ['set', `${key}=${value}`]);
  }

  async listSecrets() {
    return this.executeCommand('secrets', ['list']);
  }

  /**
   * Project operations
   */
  async listProjects() {
    return this.executeCommand('projects', ['list']);
  }

  async linkProject(projectRef) {
    if (!projectRef) {
      throw new Error('Project reference is required');
    }
    return this.executeCommand('link', ['--project-ref', projectRef]);
  }
}

// Export for MCP integration
module.exports = SupabaseMCPServer;

// CLI interface for testing
if (require.main === module) {
  const server = new SupabaseMCPServer();
  
  const command = process.argv[2];
  const args = process.argv.slice(3);

  switch (command) {
    case 'status':
      server.dbStatus().then(console.log).catch(console.error);
      break;
    case 'deploy':
      server.deployFunction(args[0]).then(console.log).catch(console.error);
      break;
    case 'migration':
      server.createMigration(args[0]).then(console.log).catch(console.error);
      break;
    default:
      console.log('Available commands: status, deploy <function>, migration <name>');
  }
}
