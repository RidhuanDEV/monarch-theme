/**
 * Deterministic Spring Physics Engine for Monarch Theme.
 *
 * Units:
 * - `value` / `target`: arbitrary scalar coordinate (e.g. pixels, scale, opacity).
 * - `velocity` / `initialVelocity`: units per second (`units/s`).
 * - `stiffness` (k): restoring spring constant in `N/m` (`1/s²` when `mass = 1`).
 * - `damping` (c): viscous damping coefficient in `N·s/m`.
 * - `mass` (m): inertial mass in `kg` (must be > 0).
 * - `restThreshold`: convergence epsilon for both `|value - target|` and `|velocity|`.
 * - `deltaTime`: elapsed time in seconds (`s`).
 *
 * Integration uses semi-implicit (symplectic) Euler substepping capped at
 * `MAX_SUBSTEP_SECONDS = 0.008` (125 Hz minimum internal resolution) so high
 * stiffness values remain unconditionally stable even on 30 Hz or throttled frames.
 */

export interface SpringOptions {
  /** Initial position value (default: `0`). */
  readonly initialValue?: number;
  /** Target equilibrium value (default: `initialValue`). */
  readonly target?: number;
  /** Initial velocity in units/second (default: `0`). */
  readonly initialVelocity?: number;
  /** Spring stiffness coefficient in N/m (default: `420`). */
  readonly stiffness?: number;
  /** Viscous damping coefficient in N·s/m (default: `32`). */
  readonly damping?: number;
  /** Inertial mass in kg, clamped to >= 0.01 (default: `1`). */
  readonly mass?: number;
  /** Position and velocity epsilon below which the spring snaps to rest (default: `0.001`). */
  readonly restThreshold?: number;
}

export interface SpringStepResult {
  readonly value: number;
  readonly velocity: number;
  readonly done: boolean;
}

const MAX_SUBSTEP_SECONDS = 0.008;
const MAX_FRAME_DELTA_SECONDS = 0.1;

export class Spring {
  private value: number;
  private velocity: number;
  private target: number;
  private readonly stiffness: number;
  private readonly damping: number;
  private readonly mass: number;
  private readonly restThreshold: number;

  public constructor(options: SpringOptions = {}) {
    const initialValue = Number.isFinite(options.initialValue) ? (options.initialValue ?? 0) : 0;
    this.value = initialValue;
    this.target = Number.isFinite(options.target) ? (options.target ?? initialValue) : initialValue;
    this.velocity = Number.isFinite(options.initialVelocity) ? (options.initialVelocity ?? 0) : 0;
    this.stiffness = Math.max(1, options.stiffness ?? 420);
    this.damping = Math.max(0.1, options.damping ?? 32);
    this.mass = Math.max(0.01, options.mass ?? 1);
    this.restThreshold = Math.max(1e-6, options.restThreshold ?? 0.001);
  }

  public getValue(): number {
    return this.value;
  }

  public getVelocity(): number {
    return this.velocity;
  }

  public getTarget(): number {
    return this.target;
  }

  public setTarget(nextTarget: number): void {
    if (Number.isFinite(nextTarget)) {
      this.target = nextTarget;
    }
  }

  public reset(value: number, velocity = 0, target = value): void {
    if (Number.isFinite(value)) this.value = value;
    if (Number.isFinite(velocity)) this.velocity = velocity;
    if (Number.isFinite(target)) this.target = target;
  }

  public isAtRest(): boolean {
    return (
      Math.abs(this.value - this.target) <= this.restThreshold &&
      Math.abs(this.velocity) <= this.restThreshold
    );
  }

  /**
   * Advances the spring simulation by `deltaTimeSeconds` seconds.
   * Large deltas (e.g. backgrounded tabs) are clamped to `0.1s` to prevent energy explosions.
   */
  public step(deltaTimeSeconds: number): SpringStepResult {
    if (!Number.isFinite(deltaTimeSeconds) || deltaTimeSeconds <= 0) {
      return { value: this.value, velocity: this.velocity, done: this.isAtRest() };
    }

    const clampedDt = Math.min(deltaTimeSeconds, MAX_FRAME_DELTA_SECONDS);
    const steps = Math.max(1, Math.ceil(clampedDt / MAX_SUBSTEP_SECONDS));
    const h = clampedDt / steps;

    for (let i = 0; i < steps; i++) {
      const displacement = this.value - this.target;
      const force = -this.stiffness * displacement - this.damping * this.velocity;
      const acceleration = force / this.mass;
      this.velocity += acceleration * h;
      this.value += this.velocity * h;
    }

    if (this.isAtRest()) {
      this.value = this.target;
      this.velocity = 0;
      return { value: this.value, velocity: 0, done: true };
    }

    return { value: this.value, velocity: this.velocity, done: false };
  }
}

export function createSpring(options: SpringOptions = {}): Spring {
  return new Spring(options);
}
