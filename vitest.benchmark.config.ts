import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    include: ['benchmarks/**/*.bench.{js,ts}'],
    benchmark: {
      include: ['benchmarks/**/*.bench.{js,ts}'],
      outputFile: 'benchmarks/results.json',
      reporters: ['verbose', 'json'],
    },
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
      '@ai-employees': path.resolve(__dirname, './ai-employees'),
      '@blueprint': path.resolve(__dirname, './blueprint_builder'),
      '@ghl': path.resolve(__dirname, './ghl-wrapper/src'),
      '@admin': path.resolve(__dirname, './admin-dashboard/src')
    }
  }
})