import { semver } from 'bun';

export function assertMateCompatibility(version: string, range: string): void {
  if (!semver.satisfies(version, range)) {
    throw new Error(`Mate ${version} does not satisfy template compatibility range ${range}`);
  }
}
