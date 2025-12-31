/**
 * Calculates cycling speed based on power, grade, and rider parameters.
 * Solves: Power = (Gravity + Rolling + Aero) * Velocity
 * 
 * P = (g * sin(atan(grade)) * mass * v) + (Cr * g * cos(atan(grade)) * mass * v) + (0.5 * Cd * A * rho * v^3)
 * 
 * Since v is in the cubic term, we use a simple iterative approach (Newton's method or binary search)
 * to solve for v given P.
 */

const GRAVITY = 9.81;
const RIDER_MASS = 75; // kg (rider)
const BIKE_MASS = 10; // kg (bike)
const TOTAL_MASS = RIDER_MASS + BIKE_MASS;
const CR = 0.005; // Rolling resistance coefficient
const CD_A = 0.32; // Drag coefficient * Frontal Area
const RHO = 1.225; // Air density (kg/m^3)
const DRIVETRAIN_LOSS = 0.96; // 4% loss

export const calculateSpeed = (powerWatts: number, gradePercent: number): number => {
  if (powerWatts <= 0) return 0;

  const grade = gradePercent / 100;
  const effectivePower = powerWatts * DRIVETRAIN_LOSS;
  
  // Initial guess (m/s)
  let v = 10; 
  
  // Simple iterative solver (5 iterations is usually enough for display precision)
  for(let i = 0; i < 10; i++) {
    const forceGravity = TOTAL_MASS * GRAVITY * Math.sin(Math.atan(grade));
    const forceRolling = TOTAL_MASS * GRAVITY * Math.cos(Math.atan(grade)) * CR;
    const forceAero = 0.5 * CD_A * RHO * (v * v);
    const totalForce = forceGravity + forceRolling + forceAero;
    
    // P = F * v  =>  v_new = P / F
    // However, F depends on v. We use a relaxation factor to stabilize.
    
    const requiredForce = effectivePower / v;
    
    // If we are providing more power than required for current V, we accelerate.
    // If less, we decelerate.
    // This is a simplified solver for steady-state speed at this power/grade.
    
    const fNet = (effectivePower / v) - totalForce;
    
    // Newton step approximation: v_new = v + fNet / (derivative of force wrt v)
    // Derivative of total force ~ derivative of Aero = 1.5 * CD_A * RHO * v
    // (Rough approximation)
    
    const dfDv = 1.5 * CD_A * RHO * v; // Only considering Aero derivative dominating at speed
    
    const vNew = v + (fNet / (dfDv + 10)); // +10 to prevent division by zero at low speeds
    
    if (Math.abs(vNew - v) < 0.1) {
      v = vNew;
      break;
    }
    v = vNew;
  }

  // Ensure result is non-negative
  v = Math.max(0, v);

  // Convert m/s to km/h
  return v * 3.6;
};