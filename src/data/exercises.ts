import type { Equipment, Rank, StatKey, Unit } from '../engine/types';

export type Muscle = 'chest' | 'back' | 'shoulders' | 'arms' | 'core' | 'legs' | 'glutes' | 'cardio';
export type ExerciseCategory = 'push' | 'pull' | 'core' | 'legs' | 'cardio' | 'mobility';
/** Difficulty level inside a category ladder. */
export type Tier = 1 | 2 | 3 | 4 | 5 | 6;

export interface Tutorial {
  steps: string[];
  mistakes: string[];
  breathing: string;
  /** Seconds for the lowering, pause and lifting phases of one rep. */
  tempo: [down: number, hold: number, up: number] | null;
}

export interface Exercise {
  id: string;
  name: string;
  unit: Unit;
  muscles: Muscle[];
  equipment: Equipment;
  stat: StatKey;
  category: ExerciseCategory;
  tier: Tier;
  cue: string;
  tutorial: Tutorial;
}

export const MUSCLE_LABEL: Record<Muscle, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  arms: 'Arms',
  core: 'Core',
  legs: 'Legs',
  glutes: 'Glutes',
  cardio: 'Cardio',
};

export const CATEGORY_INFO: Record<ExerciseCategory, { label: string; icon: string; desc: string }> = {
  push: { label: 'Push', icon: 'arm-flex', desc: 'Chest, shoulders and triceps: pressing strength.' },
  pull: { label: 'Pull', icon: 'rowing', desc: 'Back and biceps: pulling strength and posture.' },
  core: { label: 'Core', icon: 'human', desc: 'Abs and trunk stability for every other lift.' },
  legs: { label: 'Legs', icon: 'run', desc: 'Quads, hamstrings, glutes and calves.' },
  cardio: { label: 'Cardio', icon: 'heart-pulse', desc: 'Heart, lungs and work capacity.' },
  mobility: { label: 'Mobility', icon: 'yoga', desc: 'Range of motion, recovery and joint health.' },
};

export const TIER_LABEL: Record<Tier, string> = {
  1: 'Foundation',
  2: 'Novice',
  3: 'Standard',
  4: 'Advanced',
  5: 'Expert',
  6: 'Master',
};

const DEFAULT_BREATHING: Record<ExerciseCategory, string> = {
  push: 'Inhale as you lower, exhale as you press away.',
  pull: 'Exhale as you pull, inhale as you return under control.',
  core: 'Brace and breathe shallowly behind the brace; never hold your breath for long.',
  legs: 'Inhale and brace before you descend, exhale as you drive up.',
  cardio: 'Settle into a steady rhythm; you should be able to speak in short phrases.',
  mobility: 'Slow nasal breathing; relax deeper into the stretch on every exhale.',
};

type Def = {
  id: string; name: string; unit: Unit; muscles: Muscle[]; equipment: Equipment; stat: StatKey;
  category: ExerciseCategory; tier: Tier; cue: string; steps: string[]; mistakes: string[];
  breathing?: string; tempo?: [number, number, number] | null;
};

function def(d: Def): Exercise {
  const { steps, mistakes, breathing, tempo, ...rest } = d;
  return {
    ...rest,
    tutorial: {
      steps,
      mistakes,
      breathing: breathing ?? DEFAULT_BREATHING[d.category],
      tempo: tempo === undefined ? (d.unit === 'reps' ? [2, 0, 1] : null) : tempo,
    },
  };
}

export const EXERCISES: Exercise[] = [
  // ── PUSH ────────────────────────────────────────────────────────────────
  def({ id: 'wall_pushup', name: 'Wall Push-ups', unit: 'reps', muscles: ['chest', 'arms'], equipment: 'none', stat: 'str', category: 'push', tier: 1,
    cue: 'Hands on the wall at shoulder height, body straight.',
    steps: ['Stand an arm\'s length from a wall, hands flat at shoulder height and width.', 'Keep heels down and body in one straight line.', 'Bend the elbows to bring your chest toward the wall.', 'Press back until arms are straight.'],
    mistakes: ['Sagging hips or poking the head forward.', 'Flaring elbows straight out to the sides.'] }),
  def({ id: 'incline_pushup', name: 'Incline Push-ups', unit: 'reps', muscles: ['chest', 'arms', 'shoulders'], equipment: 'none', stat: 'str', category: 'push', tier: 2,
    cue: 'Hands on a bench or table; the lower the surface, the harder.',
    steps: ['Place hands on a sturdy bench, table or counter, slightly wider than shoulders.', 'Walk feet back until your body is a straight plank.', 'Lower your chest to the edge with elbows at about 45°.', 'Press back up to full lockout.'],
    mistakes: ['Using a surface that slides.', 'Only doing half the range of motion.'] }),
  def({ id: 'knee_pushup', name: 'Knee Push-ups', unit: 'reps', muscles: ['chest', 'arms'], equipment: 'none', stat: 'str', category: 'push', tier: 2,
    cue: 'Knees down, hips in line with shoulders.',
    steps: ['Start in a plank, then lower your knees to the floor.', 'Keep a straight line from knees to head.', 'Lower until your chest is a fist-height from the floor.', 'Press up and squeeze your chest at the top.'],
    mistakes: ['Hips piked up in the air.', 'Letting the lower back sag.'] }),
  def({ id: 'pushup', name: 'Push-ups', unit: 'reps', muscles: ['chest', 'arms', 'shoulders'], equipment: 'none', stat: 'str', category: 'push', tier: 3,
    cue: 'Body in a straight line, chest to fist height, full lockout.',
    steps: ['Hands under shoulders, legs straight, weight on the balls of your feet.', 'Squeeze glutes and brace the abs to lock in a straight line.', 'Lower with elbows at about 45° until your chest is a fist from the floor.', 'Press the floor away to full lockout.'],
    mistakes: ['Head dropping toward the floor.', 'Elbows flared to 90°, which stresses the shoulders.', 'Half reps.'] }),
  def({ id: 'wide_pushup', name: 'Wide Push-ups', unit: 'reps', muscles: ['chest', 'shoulders'], equipment: 'none', stat: 'str', category: 'push', tier: 3,
    cue: 'Hands 1.5× shoulder width to bias the chest.',
    steps: ['Set hands about one and a half shoulder-widths apart.', 'Brace into a straight plank.', 'Lower slowly, feeling the stretch across the chest.', 'Press up without locking the elbows aggressively.'],
    mistakes: ['Going too wide, which loads the shoulder joint.', 'Rushing the descent.'] }),
  def({ id: 'diamond_pushup', name: 'Diamond Push-ups', unit: 'reps', muscles: ['arms', 'chest'], equipment: 'none', stat: 'str', category: 'push', tier: 4,
    cue: 'Hands form a diamond under the sternum; elbows tight.',
    steps: ['Touch thumbs and index fingers together to make a diamond under your chest.', 'Walk feet back into a plank.', 'Lower with elbows brushing your ribs.', 'Press up, focusing on the triceps.'],
    mistakes: ['Elbows flaring out.', 'Placing the hands under the face instead of the sternum.'] }),
  def({ id: 'decline_pushup', name: 'Decline Push-ups', unit: 'reps', muscles: ['shoulders', 'chest'], equipment: 'none', stat: 'str', category: 'push', tier: 4,
    cue: 'Feet raised on a step or chair; upper chest and shoulders work harder.',
    steps: ['Put your feet on a step, bench or chair behind you.', 'Hands on the floor, a little wider than shoulders.', 'Lower your forehead/upper chest toward the floor.', 'Press back up while keeping your hips level.'],
    mistakes: ['Hips sagging below the line.', 'Using a support that is too high to start with.'] }),
  def({ id: 'pike_pushup', name: 'Pike Push-ups', unit: 'reps', muscles: ['shoulders', 'arms'], equipment: 'none', stat: 'str', category: 'push', tier: 4,
    cue: 'Hips high, lower the head between the hands.',
    steps: ['Start in a downward-dog: hips high, legs as straight as you can.', 'Hands shoulder-width, eyes looking at your feet.', 'Bend the elbows to lower the crown of your head toward the floor in front of your hands.', 'Press back up to the inverted V.'],
    mistakes: ['Turning it into a regular push-up by dropping the hips.', 'Letting elbows splay outward.'] }),
  def({ id: 'dips', name: 'Chair Dips', unit: 'reps', muscles: ['arms', 'chest'], equipment: 'none', stat: 'str', category: 'push', tier: 3,
    cue: 'Shoulders down, elbows back, 90° at the bottom.',
    steps: ['Sit on the edge of a sturdy chair, hands gripping the edge beside your hips.', 'Slide your hips off the chair, legs bent (straighten them to make it harder).', 'Bend elbows straight back until they reach about 90°.', 'Press up to straight arms.'],
    mistakes: ['Shrugging the shoulders toward the ears.', 'Going far below 90°, which strains the shoulders.'] }),
  def({ id: 'archer_pushup', name: 'Archer Push-ups', unit: 'reps', muscles: ['chest', 'arms', 'shoulders'], equipment: 'none', stat: 'str', category: 'push', tier: 5,
    cue: 'Very wide hands; shift your weight over one arm while the other stays straight.',
    steps: ['Set hands about twice shoulder width, fingers turned slightly out.', 'Lower toward one hand while the other arm stays almost straight.', 'Press back to the middle, then alternate sides.', 'Count each side as one rep.'],
    mistakes: ['Bending both arms equally (that\'s just a wide push-up).', 'Twisting the hips.'] }),
  def({ id: 'pseudo_planche_pushup', name: 'Pseudo-Planche Push-ups', unit: 'reps', muscles: ['shoulders', 'chest', 'arms'], equipment: 'none', stat: 'str', category: 'push', tier: 6,
    cue: 'Hands by the hips, fingers out, lean forward over the hands.',
    steps: ['Place hands beside your waist with fingers pointing out or back.', 'Lean your shoulders well in front of your hands and round the upper back slightly.', 'Lower while keeping the forward lean.', 'Press up without losing the lean.'],
    mistakes: ['Losing the lean as you get tired.', 'Skipping the wrist warm-up.'],
    tempo: [3, 1, 1] }),
  // ── PULL ────────────────────────────────────────────────────────────────
  def({ id: 'superman', name: 'Superman Hold', unit: 'sec', muscles: ['back'], equipment: 'none', stat: 'end', category: 'pull', tier: 1,
    cue: 'Lift arms and legs, squeeze glutes and upper back.',
    steps: ['Lie face down with arms extended overhead.', 'Squeeze the glutes and lift arms, chest and legs a few centimetres.', 'Keep the neck long, eyes on the floor.', 'Hold for the target time.'],
    mistakes: ['Cranking the neck up.', 'Bending the knees to fake height.'] }),
  def({ id: 'doorframe_row', name: 'Doorframe Rows', unit: 'reps', muscles: ['back', 'arms'], equipment: 'none', stat: 'str', category: 'pull', tier: 1,
    cue: 'Hold a doorframe, lean back and pull your chest to it.',
    steps: ['Stand in a doorway and grip both sides of the frame at chest height.', 'Walk your feet forward and lean back with straight arms.', 'Squeeze the shoulder blades and pull your chest toward the frame.', 'Lower slowly back to straight arms.'],
    mistakes: ['Pulling with the arms only, without squeezing the back.', 'Bending at the hips.'] }),
  def({ id: 'inverted_row', name: 'Table Inverted Rows', unit: 'reps', muscles: ['back', 'arms'], equipment: 'none', stat: 'str', category: 'pull', tier: 3,
    cue: 'Under a sturdy table, pull your chest to the edge.',
    steps: ['Lie under a very sturdy table and grip the edge, hands shoulder-width.', 'Keep your body straight from heels to head (bend knees to make it easier).', 'Pull until your chest touches the edge, squeezing the shoulder blades.', 'Lower all the way to straight arms.'],
    mistakes: ['Using a table that can tip.', 'Hips sagging toward the floor.'] }),
  def({ id: 'negative_pullup', name: 'Negative Pull-ups', unit: 'reps', muscles: ['back', 'arms'], equipment: 'gym', stat: 'str', category: 'pull', tier: 4,
    cue: 'Jump to the top, lower yourself as slowly as possible.',
    steps: ['Use a box or jump so your chin is above the bar.', 'Hold the top position for a second.', 'Lower yourself slowly over 3–5 seconds to a dead hang.', 'Step down and reset.'],
    mistakes: ['Dropping quickly through the bottom half.', 'Kicking the legs.'],
    tempo: [5, 1, 0] }),
  def({ id: 'chin_up', name: 'Chin-ups', unit: 'reps', muscles: ['back', 'arms'], equipment: 'gym', stat: 'str', category: 'pull', tier: 5,
    cue: 'Palms facing you; chest to the bar.',
    steps: ['Hang from the bar with palms facing you, hands shoulder-width.', 'Pull shoulders down and back, then drive elbows to your ribs.', 'Pull until your chin clears the bar.', 'Lower under control to a full hang.'],
    mistakes: ['Kipping or swinging.', 'Stopping short of a full hang.'] }),
  def({ id: 'pullup', name: 'Pull-ups', unit: 'reps', muscles: ['back', 'arms'], equipment: 'gym', stat: 'str', category: 'pull', tier: 5,
    cue: 'Dead hang to chin over bar, no kipping.',
    steps: ['Grip the bar overhand, slightly wider than shoulders.', 'Start from a dead hang with engaged shoulders.', 'Pull your elbows down toward your back pockets until your chin is over the bar.', 'Lower slowly to a full hang.'],
    mistakes: ['Half reps from a bent-arm start.', 'Craning the neck to get the chin over.'] }),
  def({ id: 'archer_pullup', name: 'Archer Pull-ups', unit: 'reps', muscles: ['back', 'arms'], equipment: 'gym', stat: 'str', category: 'pull', tier: 6,
    cue: 'Wide grip; pull toward one hand while the other arm straightens.',
    steps: ['Take a very wide overhand grip.', 'Pull toward one hand while the other arm slides straight along the bar.', 'Lower to a dead hang, then alternate sides.', 'Count each side as one rep.'],
    mistakes: ['Rotating the body.', 'Attempting before you can do 12+ strict pull-ups.'] }),
  def({ id: 'db_row', name: 'Dumbbell Row', unit: 'reps', muscles: ['back', 'arms'], equipment: 'dumbbells', stat: 'str', category: 'pull', tier: 2,
    cue: 'Pull elbow to hip, flat back.',
    steps: ['Put one hand and knee on a bench, or stagger your stance and hinge forward.', 'Let the dumbbell hang straight down with a flat back.', 'Row the elbow up toward your hip.', 'Lower to a full stretch.'],
    mistakes: ['Twisting the torso to swing the weight up.', 'Rounding the back.'] }),
  def({ id: 'db_curl', name: 'Dumbbell Curl', unit: 'reps', muscles: ['arms'], equipment: 'dumbbells', stat: 'str', category: 'pull', tier: 2,
    cue: 'Elbows pinned, no swinging.',
    steps: ['Stand tall with dumbbells at your sides, palms forward.', 'Keep elbows pinned to your ribs.', 'Curl the weights up to your shoulders.', 'Lower slowly to full extension.'],
    mistakes: ['Swinging the hips for momentum.', 'Elbows drifting forward.'] }),
  def({ id: 'lat_pulldown', name: 'Lat Pulldown', unit: 'reps', muscles: ['back', 'arms'], equipment: 'gym', stat: 'str', category: 'pull', tier: 3,
    cue: 'Pull to upper chest, lean back slightly.',
    steps: ['Sit with thighs locked under the pads, grip slightly wider than shoulders.', 'Lean back about 15° with your chest up.', 'Pull the bar to your upper chest, driving elbows down.', 'Let the bar rise slowly until your arms are straight.'],
    mistakes: ['Pulling the bar behind the neck.', 'Leaning way back to use body weight.'] }),
  def({ id: 'deadlift', name: 'Deadlift', unit: 'reps', muscles: ['back', 'glutes', 'legs'], equipment: 'gym', stat: 'str', category: 'pull', tier: 5,
    cue: 'Bar over mid-foot, push the floor away.',
    steps: ['Stand with the bar over mid-foot, feet hip-width.', 'Hinge down and grip just outside your legs; pull the slack out of the bar.', 'Chest up, back flat, push the floor away until you stand tall.', 'Hinge back down, keeping the bar against your legs.'],
    mistakes: ['Rounding the lower back.', 'Letting the bar drift away from your legs.', 'Leaning back at the top.'] }),
  // ── CORE ────────────────────────────────────────────────────────────────
  def({ id: 'dead_bug', name: 'Dead Bug', unit: 'reps', muscles: ['core'], equipment: 'none', stat: 'end', category: 'core', tier: 1,
    cue: 'Lower back glued to the floor while opposite arm and leg extend.',
    steps: ['Lie on your back, arms up, knees bent at 90° above the hips.', 'Press your lower back into the floor.', 'Slowly extend the opposite arm and leg toward the floor.', 'Return and switch sides; each side counts as one rep.'],
    mistakes: ['Lower back arching off the floor.', 'Moving fast.'], tempo: [2, 1, 2] }),
  def({ id: 'crunch', name: 'Crunches', unit: 'reps', muscles: ['core'], equipment: 'none', stat: 'end', category: 'core', tier: 1,
    cue: 'Ribs toward hips, lower back stays down.',
    steps: ['Lie on your back, knees bent, feet flat.', 'Hands lightly behind the head or crossed on the chest.', 'Curl your ribs toward your hips, lifting the shoulder blades.', 'Lower with control.'],
    mistakes: ['Yanking on the neck.', 'Using momentum.'] }),
  def({ id: 'plank', name: 'Plank', unit: 'sec', muscles: ['core', 'shoulders'], equipment: 'none', stat: 'end', category: 'core', tier: 2,
    cue: 'Elbows under shoulders, brace like taking a punch.',
    steps: ['Forearms on the floor, elbows under shoulders.', 'Legs straight, weight on the balls of your feet.', 'Squeeze glutes, tuck the pelvis slightly, brace the abs.', 'Hold a straight line for the target time.'],
    mistakes: ['Hips too high or sagging.', 'Holding your breath.'] }),
  def({ id: 'situp', name: 'Sit-ups', unit: 'reps', muscles: ['core'], equipment: 'none', stat: 'end', category: 'core', tier: 2,
    cue: 'Feet anchored, curl up vertebra by vertebra.',
    steps: ['Lie on your back, knees bent, feet anchored or flat.', 'Cross your arms on your chest.', 'Curl up one vertebra at a time until you\'re upright.', 'Roll back down slowly.'],
    mistakes: ['Jerking up from the neck.', 'Flopping back down.'] }),
  def({ id: 'russian_twist', name: 'Russian Twists', unit: 'reps', muscles: ['core'], equipment: 'none', stat: 'end', category: 'core', tier: 2,
    cue: 'Lean back 45°, rotate from the ribs.',
    steps: ['Sit with knees bent and lean back about 45°.', 'Clasp hands in front of your chest (lift feet to make it harder).', 'Rotate your ribs to one side, then the other.', 'Each touch to a side is one rep.'],
    mistakes: ['Moving only the arms.', 'Rounding the back.'] }),
  def({ id: 'side_plank', name: 'Side Plank', unit: 'sec', muscles: ['core'], equipment: 'none', stat: 'end', category: 'core', tier: 3,
    cue: 'Elbow under shoulder, hips high, body in one line.',
    steps: ['Lie on your side with the elbow under the shoulder.', 'Stack the feet (or stagger them for balance).', 'Lift the hips so the body forms a straight line.', 'Hold, then switch sides halfway through the time.'],
    mistakes: ['Hips sinking.', 'Rolling the chest toward the floor.'] }),
  def({ id: 'leg_raise', name: 'Leg Raises', unit: 'reps', muscles: ['core'], equipment: 'none', stat: 'end', category: 'core', tier: 3,
    cue: 'Lower back pressed down, slow on the way down.',
    steps: ['Lie flat, hands under the hips for support.', 'Keep legs straight and together.', 'Raise legs to vertical.', 'Lower slowly, stopping before the lower back arches.'],
    mistakes: ['Arching the lower back.', 'Dropping the legs quickly.'], tempo: [3, 0, 1] }),
  def({ id: 'mountain_climber', name: 'Mountain Climbers', unit: 'reps', muscles: ['core', 'cardio'], equipment: 'none', stat: 'agi', category: 'core', tier: 3,
    cue: 'Drive knees fast, hips level.',
    steps: ['Start in a high plank, hands under shoulders.', 'Drive one knee toward the chest.', 'Switch legs quickly, like running in place.', 'Each knee drive counts as one rep.'],
    mistakes: ['Hips bouncing up and down.', 'Shoulders drifting behind the hands.'], tempo: null }),
  def({ id: 'hollow_hold', name: 'Hollow Body Hold', unit: 'sec', muscles: ['core'], equipment: 'none', stat: 'end', category: 'core', tier: 4,
    cue: 'Lower back flat, arms and legs hovering.',
    steps: ['Lie on your back and press the lower back into the floor.', 'Lift your shoulders and legs a few centimetres, arms extended overhead.', 'Make a shallow banana shape.', 'Hold; bend the knees if the lower back lifts.'],
    mistakes: ['Lower back peeling off the floor.', 'Holding your breath.'] }),
  def({ id: 'v_up', name: 'V-ups', unit: 'reps', muscles: ['core'], equipment: 'none', stat: 'end', category: 'core', tier: 5,
    cue: 'Hands and feet meet above the hips.',
    steps: ['Lie flat, arms overhead, legs straight.', 'Lift arms and legs at the same time, folding into a V.', 'Reach your hands toward your toes.', 'Lower back down with control.'],
    mistakes: ['Bending the knees a lot.', 'Slamming back to the floor.'] }),
  def({ id: 'hanging_leg_raise', name: 'Hanging Leg Raises', unit: 'reps', muscles: ['core'], equipment: 'gym', stat: 'end', category: 'core', tier: 6,
    cue: 'Hang still, raise straight legs to the bar.',
    steps: ['Hang from a bar with an overhand grip, shoulders engaged.', 'Keep the legs straight and together.', 'Raise them to hip height or higher without swinging.', 'Lower slowly.'],
    mistakes: ['Swinging for momentum.', 'Only lifting the knees.'], tempo: [3, 0, 1] }),
  // ── LEGS ────────────────────────────────────────────────────────────────
  def({ id: 'glute_bridge', name: 'Glute Bridges', unit: 'reps', muscles: ['glutes'], equipment: 'none', stat: 'vit', category: 'legs', tier: 1,
    cue: 'Drive through heels, squeeze at the top for 1s.',
    steps: ['Lie on your back, knees bent, feet flat and hip-width.', 'Drive through the heels to lift the hips.', 'Squeeze the glutes hard at the top.', 'Lower slowly.'],
    mistakes: ['Arching the lower back instead of using the glutes.', 'Pushing through the toes.'], tempo: [2, 1, 1] }),
  def({ id: 'calf_raise', name: 'Calf Raises', unit: 'reps', muscles: ['legs'], equipment: 'none', stat: 'vit', category: 'legs', tier: 1,
    cue: 'Full stretch at the bottom, pause at the top.',
    steps: ['Stand on the edge of a step (or flat floor), holding a wall for balance.', 'Lower the heels for a full stretch.', 'Rise onto the balls of your feet as high as possible.', 'Pause, then lower.'],
    mistakes: ['Bouncing.', 'Short range of motion.'], tempo: [2, 1, 1] }),
  def({ id: 'squat', name: 'Squats', unit: 'reps', muscles: ['legs', 'glutes'], equipment: 'none', stat: 'vit', category: 'legs', tier: 2,
    cue: 'Hips below knees, chest up, knees track toes.',
    steps: ['Stand with feet shoulder-width, toes slightly out.', 'Push the hips back and bend the knees, keeping the chest up.', 'Descend until your hips are at or below knee height.', 'Drive through the whole foot to stand.'],
    mistakes: ['Knees caving inward.', 'Heels lifting off the floor.', 'Rounding the back.'] }),
  def({ id: 'wall_sit', name: 'Wall Sit', unit: 'sec', muscles: ['legs'], equipment: 'none', stat: 'vit', category: 'legs', tier: 2,
    cue: 'Thighs parallel to floor, back flat on the wall.',
    steps: ['Lean your back against a wall.', 'Slide down until knees are at 90°, thighs parallel to the floor.', 'Keep knees over ankles.', 'Hold for the target time.'],
    mistakes: ['Hands pushing on the thighs.', 'Knees past the toes.'] }),
  def({ id: 'lunge', name: 'Lunges', unit: 'reps', muscles: ['legs', 'glutes'], equipment: 'none', stat: 'vit', category: 'legs', tier: 3,
    cue: 'Back knee kisses the floor, torso upright.',
    steps: ['Stand tall, then step one foot forward.', 'Lower until the back knee almost touches the floor.', 'Keep the front knee over the ankle.', 'Push back to standing and alternate legs.'],
    mistakes: ['Front knee collapsing inward.', 'Leaning the torso far forward.'] }),
  def({ id: 'bulgarian_split_squat', name: 'Bulgarian Split Squats', unit: 'reps', muscles: ['legs', 'glutes'], equipment: 'none', stat: 'vit', category: 'legs', tier: 4,
    cue: 'Rear foot on a bench, drop straight down.',
    steps: ['Stand about two steps in front of a bench and place the top of your rear foot on it.', 'Lower straight down until the front thigh is parallel to the floor.', 'Keep your weight on the front heel.', 'Drive up; finish all reps, then switch legs.'],
    mistakes: ['Standing too close to the bench.', 'Bouncing off the back leg.'] }),
  def({ id: 'jump_squat', name: 'Jump Squats', unit: 'reps', muscles: ['legs', 'cardio'], equipment: 'none', stat: 'agi', category: 'legs', tier: 4,
    cue: 'Explode up, land softly into the next rep.',
    steps: ['Squat down to about parallel.', 'Explode upward, swinging your arms.', 'Land softly on the balls of your feet with bent knees.', 'Sink straight into the next rep.'],
    mistakes: ['Landing with stiff legs.', 'Knees caving on the landing.'], tempo: null }),
  def({ id: 'shrimp_squat', name: 'Shrimp Squats', unit: 'reps', muscles: ['legs', 'glutes'], equipment: 'none', stat: 'vit', category: 'legs', tier: 5,
    cue: 'Hold the back foot, lower the rear knee to the floor.',
    steps: ['Stand on one leg and hold the other foot behind you.', 'Lean slightly forward and squat down on the standing leg.', 'Lightly touch the back knee to the floor.', 'Stand back up; alternate legs between sets.'],
    mistakes: ['Dropping onto the knee.', 'Heel lifting off the floor.'], tempo: [3, 0, 1] }),
  def({ id: 'pistol_squat', name: 'Pistol Squats', unit: 'reps', muscles: ['legs', 'glutes', 'core'], equipment: 'none', stat: 'vit', category: 'legs', tier: 6,
    cue: 'One leg, the other held straight out front.',
    steps: ['Stand on one leg, the other extended in front of you.', 'Reach your arms forward for balance.', 'Squat all the way down on the standing leg.', 'Drive back up without letting the free foot touch.'],
    mistakes: ['Heel lifting.', 'Collapsing at the bottom without control.'], tempo: [3, 0, 1] }),
  def({ id: 'db_goblet_squat', name: 'Goblet Squat', unit: 'reps', muscles: ['legs', 'glutes'], equipment: 'dumbbells', stat: 'vit', category: 'legs', tier: 3,
    cue: 'Hold the bell at the chest, sit between your heels.',
    steps: ['Hold a dumbbell vertically against your chest.', 'Stand with feet slightly wider than shoulders.', 'Sit down between your heels, elbows inside the knees.', 'Drive up to standing.'],
    mistakes: ['Letting the weight pull you forward.', 'Shallow depth.'] }),
  def({ id: 'db_rdl', name: 'Dumbbell Romanian Deadlift', unit: 'reps', muscles: ['glutes', 'back', 'legs'], equipment: 'dumbbells', stat: 'vit', category: 'legs', tier: 3,
    cue: 'Hinge at hips, soft knees, bells close to legs.',
    steps: ['Hold dumbbells in front of your thighs.', 'With soft knees, push the hips back and slide the weights down your legs.', 'Stop when you feel a strong hamstring stretch, back still flat.', 'Drive the hips forward to stand.'],
    mistakes: ['Rounding the back.', 'Turning it into a squat.'], tempo: [3, 0, 1] }),
  def({ id: 'back_squat', name: 'Barbell Back Squat', unit: 'reps', muscles: ['legs', 'glutes'], equipment: 'gym', stat: 'vit', category: 'legs', tier: 5,
    cue: 'Brace, break at hips and knees together.',
    steps: ['Set the bar on your upper back and unrack it.', 'Brace the core and break at the hips and knees together.', 'Descend to at least parallel.', 'Drive up while keeping the chest up.'],
    mistakes: ['Losing the brace at the bottom.', 'Knees caving inward.'] }),
  // ── CARDIO ──────────────────────────────────────────────────────────────
  def({ id: 'walk', name: 'Brisk Walk', unit: 'min', muscles: ['cardio'], equipment: 'none', stat: 'vit', category: 'cardio', tier: 1,
    cue: 'Fast enough that talking takes effort.',
    steps: ['Stand tall and swing your arms naturally.', 'Walk briskly, heel to toe.', 'Keep a pace where you could talk but not sing.', 'Cool down for the last 2 minutes.'],
    mistakes: ['Strolling too slowly to raise your heart rate.', 'Looking down at your phone.'] }),
  def({ id: 'jumping_jack', name: 'Jumping Jacks', unit: 'reps', muscles: ['cardio'], equipment: 'none', stat: 'agi', category: 'cardio', tier: 2,
    cue: 'Land on the balls of your feet, arms fully overhead.',
    steps: ['Stand with feet together, arms at your sides.', 'Jump the feet out while swinging the arms overhead.', 'Jump back to the start.', 'Keep a steady rhythm.'],
    mistakes: ['Landing on the heels.', 'Half arm swings.'], tempo: null }),
  def({ id: 'high_knees', name: 'High Knees', unit: 'sec', muscles: ['cardio'], equipment: 'none', stat: 'agi', category: 'cardio', tier: 2,
    cue: 'Knees to hip height, quick arms.',
    steps: ['Stand tall and run in place.', 'Drive the knees up to hip height.', 'Pump the arms in rhythm.', 'Stay on the balls of your feet.'],
    mistakes: ['Leaning back.', 'Knees barely lifting.'] }),
  def({ id: 'run', name: 'Run', unit: 'km', muscles: ['cardio', 'legs'], equipment: 'none', stat: 'agi', category: 'cardio', tier: 3,
    cue: 'Conversational pace; walk breaks are allowed.',
    steps: ['Warm up with 3–5 minutes of brisk walking.', 'Run at a conversational pace with short, quick steps.', 'Land under your hips, not far in front.', 'Walk for a minute whenever you need to; finish with a cool-down.'],
    mistakes: ['Starting too fast.', 'Over-striding and landing hard on the heel.'] }),
  def({ id: 'burpee', name: 'Burpees', unit: 'reps', muscles: ['cardio', 'chest', 'legs'], equipment: 'none', stat: 'agi', category: 'cardio', tier: 4,
    cue: 'Chest to floor, jump with hands overhead.',
    steps: ['Squat down and place your hands on the floor.', 'Jump or step the feet back to a plank and lower your chest to the floor.', 'Push up, jump the feet back to the hands.', 'Jump up with arms overhead.'],
    mistakes: ['Sagging hips in the plank.', 'Skipping the full extension at the top.'], tempo: null }),
  def({ id: 'sprint', name: 'Sprint Intervals', unit: 'sec', muscles: ['cardio', 'legs'], equipment: 'none', stat: 'agi', category: 'cardio', tier: 5,
    cue: '20s all-out, 40s walk. Repeat.',
    steps: ['Warm up for at least 5 minutes.', 'Sprint at near-max effort for 20 seconds.', 'Walk for 40 seconds to recover.', 'Repeat until the time is up; the timer counts sprint time.'],
    mistakes: ['Skipping the warm-up.', 'Sprinting on a slippery surface.'] }),
  def({ id: 'tuck_jump', name: 'Tuck Jumps', unit: 'reps', muscles: ['cardio', 'legs'], equipment: 'none', stat: 'agi', category: 'cardio', tier: 6,
    cue: 'Jump high, knees to chest, land soft.',
    steps: ['Stand with feet hip-width.', 'Jump as high as you can, pulling the knees to your chest.', 'Extend the legs before landing.', 'Land softly and rebound into the next jump.'],
    mistakes: ['Landing stiff-legged.', 'Rounding forward instead of lifting the knees.'], tempo: null }),
  def({ id: 'rower', name: 'Rowing Machine', unit: 'min', muscles: ['cardio', 'back'], equipment: 'gym', stat: 'agi', category: 'cardio', tier: 3,
    cue: 'Legs, then hips, then arms.',
    steps: ['Strap in, grab the handle with straight arms.', 'Drive with the legs first, then swing the hips back.', 'Finish by pulling the handle to your lower ribs.', 'Return: arms, hips, then legs.'],
    mistakes: ['Pulling with the arms first.', 'Hunching the back.'] }),
  // ── MOBILITY ────────────────────────────────────────────────────────────
  def({ id: 'stretch', name: 'Mobility Stretch', unit: 'min', muscles: ['legs', 'back'], equipment: 'none', stat: 'foc', category: 'mobility', tier: 1,
    cue: 'Slow breathing, hold each stretch 30s.',
    steps: ['Hamstrings: sit and reach toward your toes.', 'Quads: stand and pull one heel to your glute.', 'Chest: hands behind your back, open the chest.', 'Hold each for 30 seconds; never bounce.'],
    mistakes: ['Bouncing into stretches.', 'Pushing into pain.'] }),
  def({ id: 'cat_cow', name: 'Cat-Cow', unit: 'reps', muscles: ['back', 'core'], equipment: 'none', stat: 'foc', category: 'mobility', tier: 1,
    cue: 'On all fours, round then arch the spine slowly.',
    steps: ['Kneel on all fours, hands under shoulders.', 'Inhale: drop the belly and lift the chest (cow).', 'Exhale: round the spine and tuck the chin (cat).', 'Flow slowly; each cat-and-cow is one rep.'],
    mistakes: ['Rushing.', 'Moving only the neck.'], tempo: [2, 0, 2] }),
  def({ id: 'hip_flexor_stretch', name: 'Kneeling Hip Flexor Stretch', unit: 'sec', muscles: ['legs', 'glutes'], equipment: 'none', stat: 'foc', category: 'mobility', tier: 2,
    cue: 'Half-kneel, squeeze the back glute, shift forward.',
    steps: ['Kneel on one knee, the other foot flat in front.', 'Squeeze the glute of the kneeling leg and tuck your pelvis.', 'Shift gently forward until you feel the stretch at the front of the hip.', 'Switch sides halfway through the time.'],
    mistakes: ['Arching the lower back.', 'Lunging too far forward.'] }),
  def({ id: 'deep_squat_hold', name: 'Deep Squat Hold', unit: 'sec', muscles: ['legs', 'glutes'], equipment: 'none', stat: 'foc', category: 'mobility', tier: 3,
    cue: 'Sit in the bottom of a squat, heels down, chest up.',
    steps: ['Squat as deep as you can with heels on the floor.', 'Hands together at your chest, elbows pushing the knees out.', 'Keep the chest up and breathe.', 'Hold onto a doorframe if you need balance.'],
    mistakes: ['Heels lifting.', 'Collapsing the chest.'] }),
  def({ id: 'worlds_greatest_stretch', name: 'World\'s Greatest Stretch', unit: 'reps', muscles: ['legs', 'back', 'shoulders'], equipment: 'none', stat: 'foc', category: 'mobility', tier: 4,
    cue: 'Lunge, elbow to instep, rotate and reach.',
    steps: ['Step into a deep lunge, both hands inside the front foot.', 'Drop the inside elbow toward the front instep.', 'Rotate and reach that arm to the ceiling.', 'Return and switch sides; each side is one rep.'],
    mistakes: ['Rushing through the rotation.', 'Letting the back knee collapse.'], tempo: [2, 2, 2] }),
  def({ id: 'bridge_hold', name: 'Back Bridge Hold', unit: 'sec', muscles: ['back', 'shoulders'], equipment: 'none', stat: 'foc', category: 'mobility', tier: 5,
    cue: 'Hands by the ears, push up into an arch.',
    steps: ['Lie on your back, feet flat, hands beside your ears with fingers toward your feet.', 'Press through hands and feet to lift into an arch.', 'Straighten the arms as much as you comfortably can.', 'Hold, then lower slowly onto your upper back.'],
    mistakes: ['Forcing range you don\'t have.', 'Splaying the knees wide.'] }),
  def({ id: 'pancake_stretch', name: 'Pancake Stretch', unit: 'sec', muscles: ['legs', 'back'], equipment: 'none', stat: 'foc', category: 'mobility', tier: 6,
    cue: 'Wide straddle, fold forward from the hips.',
    steps: ['Sit in a wide straddle with your knees pointing up.', 'Tilt the pelvis forward and walk your hands out.', 'Fold from the hips with a long spine.', 'Breathe and sink a little deeper on each exhale.'],
    mistakes: ['Rounding the upper back to fake depth.', 'Knees rolling inward.'] }),
  // ── Equipment presses (push ladder side branches) ────────────────────────
  def({ id: 'db_press', name: 'Dumbbell Floor Press', unit: 'reps', muscles: ['chest', 'arms'], equipment: 'dumbbells', stat: 'str', category: 'push', tier: 3,
    cue: 'Elbows at 45°, pause when triceps touch the floor.',
    steps: ['Lie on the floor holding dumbbells over your chest.', 'Lower until your upper arms touch the floor, elbows at about 45°.', 'Pause briefly.', 'Press back up over the chest.'],
    mistakes: ['Bouncing the elbows off the floor.', 'Wrists bending back.'] }),
  def({ id: 'db_shoulder_press', name: 'Dumbbell Shoulder Press', unit: 'reps', muscles: ['shoulders', 'arms'], equipment: 'dumbbells', stat: 'str', category: 'push', tier: 4,
    cue: 'Ribs down, press straight overhead.',
    steps: ['Hold dumbbells at shoulder height, palms forward.', 'Brace the core and keep the ribs down.', 'Press straight overhead until the arms are straight.', 'Lower back to the shoulders.'],
    mistakes: ['Arching the lower back.', 'Pressing forward instead of overhead.'] }),
  def({ id: 'bench_press', name: 'Bench Press', unit: 'reps', muscles: ['chest', 'arms', 'shoulders'], equipment: 'gym', stat: 'str', category: 'push', tier: 5,
    cue: 'Shoulder blades pinned, bar to lower chest.',
    steps: ['Lie on the bench, eyes under the bar, feet planted.', 'Pinch the shoulder blades together and grip slightly wider than shoulders.', 'Lower the bar to your lower chest.', 'Press back up over the shoulders. Always use a spotter or safety pins.'],
    mistakes: ['Bouncing the bar off the chest.', 'Flaring the elbows to 90°.'] }),
];

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise {
  const e = BY_ID.get(id);
  if (!e) throw new Error(`Unknown exercise: ${id}`);
  return e;
}

const EQUIP_LEVEL: Record<Equipment, number> = { none: 0, dumbbells: 1, gym: 2 };

export function hasEquipment(owned: Equipment, needed: Equipment): boolean {
  return EQUIP_LEVEL[owned] >= EQUIP_LEVEL[needed];
}

/** Exercises that hit the same primary muscle with the same unit — used for "swap". */
export function alternativesFor(id: string, owned: Equipment): Exercise[] {
  const ex = getExercise(id);
  return EXERCISES.filter(
    (e) => e.id !== id && e.unit === ex.unit && e.muscles[0] === ex.muscles[0] && hasEquipment(owned, e.equipment),
  );
}

/** One category's exercises from easiest to hardest. */
export function ladder(category: ExerciseCategory): Exercise[] {
  return EXERCISES.filter((e) => e.category === category).sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
}

const RANK_STEP: Record<Rank, number> = { E: 0, D: 1, C: 2, B: 3, A: 4, S: 5 };

/** Highest tier a player of `rank` may train: E → 2, D → 3 … A and S → 6. */
export function maxTierForRank(rank: Rank): Tier {
  return Math.min(6, 2 + RANK_STEP[rank]) as Tier;
}

export function formatAmount(n: number, unit: Unit): string {
  switch (unit) {
    case 'km':
      return `${n.toFixed(1)} km`;
    case 'min':
      return `${Math.floor(n)} min`;
    case 'sec':
      return n >= 60 ? `${Math.floor(n / 60)}m ${n % 60 ? `${n % 60}s` : ''}`.trim() : `${n}s`;
    default:
      return `${n}`;
  }
}
