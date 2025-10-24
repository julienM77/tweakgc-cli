/**
 * Model Extensions Patcher for Tweak GC
 *
 * Simplified patcher for v0.0.350+ that injects 4 missing models
 * using string-based manipulation after parsing.
 */

import { parseModule } from 'meriyah';
import type { ESTree } from 'meriyah';
import { isDebug } from '../misc.js';

function logError(...args: unknown[]): void {
  try {
    (
      globalThis as { console?: { error: (...a: unknown[]) => void } }
    ).console?.error(...args);
  } catch {
    /* noop */
  }
}

// ============================================================================
// STRING INJECTION PATCHES FOR MISSING MODELS
// ============================================================================

function applyAddModelsToZ1eObject(content: string): string {
  // Define new models with their full capabilities
  // Models available in VS Code extension - backend supports them
  const newModels = [
    {
      id: 'claude-3.5-sonnet',
      config:
        ':{...Jw,supports:{tool_choice:!1,reasoning:!1}}',
    },
    {
      id: 'gpt-4.1',
      config:
        ':{...Jw,supports:{tool_choice:!0,reasoning:!1,parallel_tool_calls:!1,vision:!0}}',
    },
    {
      id: 'gpt-5-mini',
      config:
        ':{...Jw,supports:{tool_choice:!0,reasoning:!1,parallel_tool_calls:!1,vision:!0}}',
    },
    {
      id: 'gpt-5-codex',
      config:
        ':{...Jw,supports:{tool_choice:!0,reasoning:!0,parallel_tool_calls:!0,vision:!0,steering:!0},toolConfigOverrides:{splitEditingTools:!0}}',
    },
    {
      id: 'grock-code-fast-1',
      config:
        ':{...Jw,supports:{tool_choice:!1,reasoning:!1,parallel_tool_calls:!1,vision:!0}}',
    },
    {
      id: 'gemini-2.5-pro',
      config:
        ':{...Jw,supports:{tool_choice:!0,reasoning:!0,parallel_tool_calls:!0,vision:!0}}',
    },
  ];

  let result = content;
  const z1ePattern = 'z1e=t=>({"sweagent-capi":{';
  const z1eIdx = result.indexOf(z1ePattern);

  if (z1eIdx > 0) {
    let depth = 0;
    let pos = z1eIdx + z1ePattern.length - 1;
    let sweagentEnd = pos;

    while (pos < result.length) {
      if (result[pos] === '{') depth++;
      if (result[pos] === '}') {
        depth--;
        if (depth === 0) {
          sweagentEnd = pos;
          break;
        }
      }
      pos++;
    }

    if (sweagentEnd > 0) {
      let modelsToInsert = '';
      for (const model of newModels) {
        modelsToInsert += `,"${model.id}"${model.config}`;
      }

      result =
        result.substring(0, sweagentEnd) +
        modelsToInsert +
        result.substring(sweagentEnd);

      if (isDebug())
        console.log(
          `✅ Added ${newModels.length} models to z1e capabilities`
        );
    }
  }

  return result;
}

function applyAddModelCasesToTokenizerPatch(content: string): string {
  // Add model cases to tokenizer - all models from VS Code extension
  const newModels = [
    'gpt-4.1',
    'gpt-4.1-2025-04-14',
    'gpt-4.1-mini',
    'gpt-4.1-mini-2025-04-14',
    'gpt-5-mini',
    'gpt-5-mini-2025-04-14',
    'gpt-5-codex',
    'gpt-5-codex-2025-04-14',
    'grock-code-fast-1',
    'gemini-2.5-pro',
  ];

  let result = content;
  const o200kPattern = 'return"o200k_base"';
  const idx = result.lastIndexOf(o200kPattern);

  if (idx > 0) {
    let casesString = '';
    for (const model of newModels) {
      casesString += `case"${model}":`;
    }

    const beforeReturn = result.substring(0, idx);
    const afterReturn = result.substring(idx);
    result = beforeReturn + casesString + afterReturn;

    if (isDebug())
      console.log(`✅ Added ${newModels.length} model cases to tokenizer`);
  }

  return result;
}

function applyAddModelsToVolArray(content: string): string {
  // Add all models to menu - from VS Code extension
  const newModels = [
    { label: 'Claude 3.5 Sonnet', value: 'claude-3.5-sonnet' },
    { label: 'GPT 4.1', value: 'gpt-4.1' },
    { label: 'GPT 5 Mini', value: 'gpt-5-mini' },
    { label: 'GPT 5 Codex', value: 'gpt-5-codex' },
    { label: 'Grock Code Fast 1', value: 'grock-code-fast-1' },
    { label: 'Gemini 2.5 Pro', value: 'gemini-2.5-pro' },
  ];

  let result = content;
  const volPattern = 'var vol=[';
  const volIdx = result.indexOf(volPattern);

  if (volIdx > 0) {
    let depth = 0;
    let pos = volIdx + volPattern.length - 1;
    let volEnd = pos;

    while (pos < result.length) {
      if (result[pos] === '[') depth++;
      if (result[pos] === ']') {
        depth--;
        if (depth === 0) {
          volEnd = pos;
          break;
        }
      }
      pos++;
    }

    if (volEnd > 0) {
      let modelsToInsert = '';
      for (const model of newModels) {
        modelsToInsert += `,{label:"${model.label}",value:"${model.value}"}`;
      }

      result =
        result.substring(0, volEnd) +
        modelsToInsert +
        result.substring(volEnd);

      if (isDebug())
        console.log(`✅ Added ${newModels.length} models to vol array`);
    }
  }

  return result;
}

function applyAddModelsToNTArray(content: string): string {
  // Add all models to premium models list
  const newModels = [
    'claude-3.5-sonnet',
    'gpt-4.1',
    'gpt-5-mini',
    'gpt-5-codex',
    'grock-code-fast-1',
    'gemini-2.5-pro',
  ];

  let result = content;
  const ntPattern = 'var nT=[';
  const ntIdx = result.indexOf(ntPattern);

  if (ntIdx > 0) {
    let pos = ntIdx + ntPattern.length;
    let ntEnd = pos;

    while (pos < result.length && result[pos] !== ']') {
      pos++;
    }
    ntEnd = pos;

    if (ntEnd > 0) {
      let modelsToInsert = '';
      for (const model of newModels) {
        modelsToInsert += `,"${model}"`;
      }

      result =
        result.substring(0, ntEnd) +
        modelsToInsert +
        result.substring(ntEnd);

      if (isDebug())
        console.log(`✅ Added ${newModels.length} models to nT array`);
    }
  }

  return result;
}

function applyAddModelsToWqMultipliers(content: string): string {
  // Add multiplier for all models
  const newModels: Record<string, number> = {
    'claude-3.5-sonnet': 1,
    'gpt-4.1': 1,
    'gpt-5-mini': 1,
    'gpt-5-codex': 1,
    'grock-code-fast-1': 1,
    'gemini-2.5-pro': 1,
  };

  let result = content;
  const wqFuncIdx = result.lastIndexOf('function Wq(');

  if (wqFuncIdx > 0) {
    const searchStart = result.indexOf('return{', wqFuncIdx);
    const searchEnd = result.indexOf('}[t]', searchStart);

    if (searchStart > 0 && searchEnd > 0) {
      let modelsToInsert = '';
      for (const [model, multiplier] of Object.entries(newModels)) {
        modelsToInsert += `,"${model}":${multiplier}`;
      }

      result =
        result.substring(0, searchEnd) +
        modelsToInsert +
        result.substring(searchEnd);

      if (isDebug())
        console.log(`✅ Added ${Object.keys(newModels).length} model multipliers`);
    }
  }

  return result;
}

// ============================================================================
// MAIN EXPORT FUNCTION
// ============================================================================

export function writeModelExtensions(content: string): string | null {
  if (isDebug()) console.log('✅ Starting model extensions patcher\n');

  // 1. Parse to validate
  let _ast: ESTree.Program;
  try {
    _ast = parseModule(content, { next: true }) as ESTree.Program;
    if (isDebug()) console.log(`✅ Parsed CLI code (${_ast.body.length} statements)\n`);
  } catch (e) {
    logError('❌ Parse failed:', e);
    return null;
  }

  // 2. Apply string-based injections
  if (isDebug()) console.log('=== Applying Model Injections ===\n');

  let output = content;

  if (isDebug()) console.log('Injecting missing models into z1e capabilities...');
  output = applyAddModelsToZ1eObject(output);

  if (isDebug()) console.log('Injecting missing models into tokenizer cases...');
  output = applyAddModelCasesToTokenizerPatch(output);

  if (isDebug()) console.log('Injecting missing models into vol menu array...');
  output = applyAddModelsToVolArray(output);

  if (isDebug()) console.log('Injecting missing models into nT premium array...');
  output = applyAddModelsToNTArray(output);

  if (isDebug()) console.log('Injecting missing models into Wq multipliers...');
  output = applyAddModelsToWqMultipliers(output);

  if (isDebug()) console.log('\n✅ All model injections complete\n');

  return output;
}
