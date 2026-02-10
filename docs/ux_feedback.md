# AR Color Sort - UX Feedback Design

Comprehensive feedback system design for multi-sensory player experience.

---

## Feedback Philosophy

**Multi-Modal Approach**: Combine Visual + Audio + Haptic feedback for every interaction to create a cohesive, satisfying experience that reinforces game state and guides player decisions.

**Feedback Principles**:
1. **Immediate**: Response within 50ms of user action
2. **Clear**: Unambiguous success/failure indication
3. **Proportional**: Intensity matches action importance
4. **Non-intrusive**: Doesn't overwhelm or distract
5. **Accessible**: Works with reduced vision, hearing, or tactile sensitivity

---

## Visual Feedback System

### 1. Container States

| State | Visual Treatment | Color | Animation |
|-------|-----------------|-------|-----------|
| **Idle** | Transparent glass, subtle rim light | White rim (0.2 opacity) | None |
| **Hovering** | Brighter rim, pulsing | White rim (0.5 opacity) | Pulse 0.3s cycle |
| **Valid Target** | Glowing outline, inner highlight | Green (#00FF88) | Pulsing glow |
| **Invalid Target** | Warning outline, shake | Red (#FF3366) | Horizontal shake 0.1s |
| **Receiving Ball** | Expanding ripple at drop point | Matching ball color | Ripple 0.5s |
| **Complete** | Full glow, particle burst | Gold (#FFD700) | Celebration particles |
| **Selected** (Source) | Thicker outline | Blue (#3388FF) | Constant glow |

### 2. Ball States

| State | Visual Treatment | Effect | Duration |
|-------|-----------------|--------|----------|
| **Idle in Stack** | Normal size, glossy shader | None | - |
| **Hovering** | 1.1x scale, slight glow | Pulsing emission | While hovering |
| **Picked Up** | 1.2x scale, strong glow | Bright emission + outline | While held |
| **Dragging** | Trail particles | Color-matched particle trail | While moving |
| **Dropping** | Return to normal scale | Motion blur | 0.3s |
| **Snapping** | Align to grid position | Smooth interpolation | 0.2s |
| **Bouncing** | Slight squash/stretch | Physics-based deformation | 0.5s |
| **Invalid Drop** | Flash red, arc return | Red tint + arc motion | 0.5s |

### 3. Color Palette for Feedback

```css
/* Success States */
--success-primary: #00FF88;
--success-glow: rgba(0, 255, 136, 0.6);

/* Error States */
--error-primary: #FF3366;
--error-glow: rgba(255, 51, 102, 0.6);

/* Hint States */
--hint-source: #FFDD00;
--hint-target: #00DDFF;
--hint-arrow: #FFFFFF;

/* Completion States */
--complete-gold: #FFD700;
--complete-particle: #FFF700;

/* Neutral States */
--neutral-rim: rgba(255, 255, 255, 0.3);
--neutral-glow: rgba(255, 255, 255, 0.1);
```

### 4. Particle Effects

#### Pickup Effect
- **Type**: Small sparkles
- **Count**: 5-8 particles
- **Color**: Matching ball color
- **Duration**: 0.3s
- **Motion**: Radial outward from ball center

#### Drag Trail
- **Type**: Streak particles
- **Count**: Continuous spawn (10/second)
- **Color**: Matching ball color with fade
- **Duration**: 0.5s lifetime each
- **Motion**: Follow ball path with slight lag

#### Drop Splash
- **Type**: Ripple + confetti
- **Count**: 12-15 particles
- **Color**: Matching ball color
- **Duration**: 0.6s
- **Motion**: Radial burst from impact point

#### Completion Burst
- **Type**: Fireworks + stars
- **Count**: 30-50 particles
- **Color**: Golden + white
- **Duration**: 2s
- **Motion**: Upward fountain with gravity falloff

#### Error Effect
- **Type**: X-shaped cross particles
- **Count**: 4 particles
- **Color**: Red
- **Duration**: 0.4s
- **Motion**: Expand then fade

### 5. UI Visual Feedback

#### Button States
- **Normal**: Subtle background, white text
- **Hover**: Brighter background, scale 1.05x
- **Pressed**: Darker background, scale 0.95x
- **Disabled**: Greyed out, 0.5 opacity
- **Active Cooldown**: Fill timer ring, pulse when ready

#### Progress Indicators
- **Move Counter**: Increments with slide animation
- **Timer**: Red pulsing below 30 seconds
- **Hint Cooldown**: Circular fill timer, green when ready
- **Star Rating**: Fill stars with golden animation on achievement

---

## Audio Feedback System

### 1. Sound Effect Library

| Event | Sound Design | Pitch | Volume | Notes |
|-------|-------------|-------|--------|-------|
| **Ball Pickup** | Soft "pop" with whoosh | Medium | 0.6 | Satisfying tactile feel |
| **Ball Drag** | Subtle wind/whoosh (looping) | Low | 0.3 | Continuous while dragging |
| **Valid Drop** | Clear "clink" + satisfying thud | Varies by color | 0.7 | Different pitch per color |
| **Invalid Drop** | Buzzer/error beep | Low | 0.5 | Short, unpleasant |
| **Container Glow** | Gentle chime | High | 0.4 | When becoming valid target |
| **Container Complete** | Ascending arpeggio | High to very high | 0.8 | Musical, celebratory |
| **Level Victory** | Fanfare with orchestral hit | Full range | 1.0 | 3-second jingle |
| **Hint Activate** | Question mark "ding" | Medium-high | 0.6 | Inquisitive tone |
| **Undo Move** | Reverse whoosh | Medium to low | 0.5 | Descending pitch |
| **Button Click** | Crisp click | Medium | 0.5 | UI confirmation |
| **Menu Open** | Swoosh up | Medium | 0.6 | Light transition |
| **Menu Close** | Swoosh down | Medium | 0.6 | Light transition |

### 2. Ball Color-Pitch Mapping

Each ball color has a unique pitch for drop sound:

```
Red:    C4 (261.63 Hz)
Blue:   E4 (329.63 Hz)
Green:  G4 (392.00 Hz)
Yellow: A4 (440.00 Hz)
Purple: C5 (523.25 Hz)
Orange: D4 (293.66 Hz)
Pink:   F4 (349.23 Hz)
```

This creates a musical quality when sorting and helps colorblind players distinguish balls by sound.

### 3. Spatial Audio (3D Positioning)

- **Container Sounds**: Positional audio at container world position
- **Ball Sounds**: Follow ball position in 3D space
- **UI Sounds**: Non-spatial, stereo centered
- **Ambient**: Gentle background soundscape (optional)
  - Soft wind chimes
  - Subtle electronic ambience
  - Variable based on level theme

### 4. Audio Accessibility

- **Visual Sound Indicators**: On-screen directional icons when sound plays
- **Closed Captions**: Text descriptions for important audio cues
- **Volume Controls**: Separate sliders for:
  - Master volume
  - SFX volume
  - Music volume (if added)
  - Ambient volume

---

## Haptic Feedback System

### 1. Haptic Pattern Library

| Event | Pattern Type | Intensity | Duration | Notes |
|-------|-------------|-----------|----------|-------|
| **Ball Pickup** | Single Medium Pulse | 0.6 | 50ms | Initial grab confirmation |
| **Ball Dragging** | Continuous Light Buzz | 0.3 | While held | Subtle presence feedback |
| **Valid Drop** | Double Tap | 0.7, 0.5 | 50ms, 80ms | Success confirmation |
| **Invalid Drop** | Triple Buzz | 0.8, 0.8, 0.8 | 100ms each | Error notification |
| **Container Hover Enter** | Light Tap | 0.4 | 30ms | Entered valid zone |
| **Container Complete** | Ascending Pattern | 0.5→0.7→0.9 | 300ms total | Celebration feel |
| **Level Victory** | Complex Pattern | Varies | 1.5s | Fireworks-like sequence |
| **Hint Shown** | Slow Double Pulse | 0.5, 0.5 | 200ms, 200ms | Attention grabber |
| **Undo** | Reverse Rumble | 0.6→0.3 | 150ms | Rewind feeling |
| **Button Press** | Quick Tap | 0.5 | 20ms | UI confirmation |
| **Menu Open/Close** | Soft Pulse | 0.4 | 40ms | Transition |

### 2. Haptic Intensity Scaling

Based on player settings:
- **Light**: 0.5x all intensities
- **Medium**: 1.0x (default)
- **Strong**: 1.5x all intensities

### 3. Platform-Specific Considerations

#### iOS (Taptic Engine)
- Use UIImpactFeedbackGenerator for varied impacts
- UINotificationFeedbackGenerator for success/error
- Custom CHHapticPattern for complex patterns

#### Android (Vibration Motor)
- Use VibrationEffect.createWaveform for patterns
- Fallback to simple vibration on older devices

---

## Feedback Event Matrix

Comprehensive mapping of all interactions to feedback responses:

| Event | Visual | Audio | Haptic | UI Update |
|-------|--------|-------|--------|-----------|
| **Hand Detected** | - | - | - | Show hand indicator |
| **Hover Container** | White pulse | - | - | - |
| **Pinch Start** | Ball scales up, glows | Pickup pop | Medium pulse | - |
| **Ball Picked** | Trail starts | Whoosh loop starts | Light buzz starts | - |
| **Drag Move** | Ball follows, trail | Whoosh continues | Buzz continues | - |
| **Hover Valid Target** | Container green glow | Chime | Light tap | Show capacity |
| **Hover Invalid Target** | Container red glow | - | - | Show X icon |
| **Valid Release** | Snap animation, ripple | Pitched clink | Double tap | Move counter++ |
| **Invalid Release** | Return arc, flash red | Error buzz | Triple buzz | Error message |
| **Container Complete** | Gold glow, particles | Arpeggio | Ascending pattern | Container marked complete |
| **Level Win** | Victory animation | Fanfare | Complex pattern | Show victory screen |
| **Hint Requested** | Highlight source/target | Question ding | Double pulse | Draw arrow, hint-- |
| **Hint Cooldown** | Greyed hint button | - | - | Timer ring |
| **Undo Move** | Reverse animation | Reverse whoosh | Reverse rumble | Move counter-- |
| **Restart Level** | Fade out, reset | Swoosh | Soft pulse | Reset UI |
| **Pause Game** | Blur background | Menu open | Pulse | Show pause UI |
| **Resume Game** | Unblur | Menu close | Pulse | Hide pause UI |

---

## Accessibility Enhancements

### 1. Colorblind Support

#### Pattern Overlays on Balls
- **Red**: Vertical stripes
- **Blue**: Horizontal stripes
- **Green**: Diagonal stripes (/)
- **Yellow**: Diagonal stripes (\)
- **Purple**: Checkerboard
- **Orange**: Dots
- **Pink**: Stars

#### High Contrast Mode
- Increase outline thickness
- Boost contrast ratios to WCAG AAA (7:1)
- Darker container glass for better visibility

### 2. Reduced Motion Mode

- Disable particle effects
- Use fade transitions instead of scale/rotation
- Reduce animation speed by 50%
- Remove camera shake on errors

### 3. One-Handed Alternative Feedback

When using button-based controls instead of gestures:
- Highlight selected container with thick border
- Show directional arrow from source to target
- Confirmation dialog before executing move

### 4. Visual Sound Indicators

- Sound wave icon appears at sound source location
- Icon size/color intensity matches sound volume
- Different icon shapes for different sound types

---

## Feedback Timing & Responsiveness

### Latency Targets

| Interaction | Target Latency | Max Acceptable |
|-------------|---------------|----------------|
| Gesture → Visual | < 50ms | 100ms |
| Gesture → Audio | < 30ms | 60ms |
| Gesture → Haptic | < 20ms | 50ms |
| Move Validation | < 100ms | 200ms |

### Animation Curves

Use easing functions for natural motion:

```
Pickup: EaseOutBack (overshoot for satisfying pop)
Drop: EaseInOutQuad (smooth acceleration/deceleration)
Return (Error): EaseInOutCubic (deliberate arc motion)
Particle: EaseOutQuad (natural falloff)
UI Transitions: EaseInOutSine (gentle, professional)
```

---

## Testing Checklist

### Visual Feedback
- [ ] All container states display correctly
- [ ] Ball scales/glows at appropriate times
- [ ] Particles spawn and cleanup properly
- [ ] Colors match specification
- [ ] No z-fighting or rendering artifacts
- [ ] Animations smooth at 60 FPS
- [ ] High contrast mode readable

### Audio Feedback
- [ ] All sounds play at correct volume
- [ ] No audio clipping or distortion
- [ ] 3D spatial audio positioned correctly
- [ ] Pitch variations work for ball colors
- [ ] Simultaneous sounds don't overwhelm
- [ ] Mute toggle works globally
- [ ] Visual indicators appear when muted

### Haptic Feedback
- [ ] Patterns feel distinct from each other
- [ ] Intensity scales correctly with settings
- [ ] No excessive battery drain
- [ ] Works on all target devices
- [ ] Disable option works properly

### Integration
- [ ] All three feedback types synchronized
- [ ] No feedback conflicts (visual blocking audio cue, etc.)
- [ ] Accessibility options work as expected
- [ ] Feedback appropriate for each difficulty level
- [ ] Performance maintained with all feedback active

---

## Future Enhancements

- **Adaptive Feedback**: Adjust intensity based on player expertise (reduce for experts)
- **Personalization**: Let players customize favorite sounds/colors
- **Thematic Variations**: Different feedback themes (futuristic, natural, retro)
- **Advanced Haptics**: Directional haptics on devices that support it
- **Audio Themes**: Optional background music with dynamic layering
