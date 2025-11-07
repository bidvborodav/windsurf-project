# M5 Stack 6-Axis Robotic Arm for POS Terminal Payment Testing

## Overview
Architecture and requirements for controlling a 6-axis M5 Stack-based robotic arm equipped with M5 vision to automate POS terminal payment testing, including L3 testing with UL (Underwriters Laboratories) tools.

## Hardware Requirements

### 1. M5 Stack Ecosystem
- **M5Stack Core** (Core2, CoreS3, or Fire)
  - Display for visual feedback
  - Built-in sensors (IMU for stability monitoring)
  - WiFi/Bluetooth for remote control

- **M5Stack Vision/Camera Module**
  - UnitCAM or M5Camera
  - Resolution: Minimum 720p for card reading/button detection
  - Frame rate: 30fps+ for real-time feedback
  - Computer vision capabilities (OpenCV integration)

### 2. 6-Axis Robotic Arm

#### **Recommended: Elephant Robotics mechArm 270 M5Stack**
- **Official Product:** mechArm 270-M5 (Compact 6-axis M5Stack-based arm)
- **Specifications:**
  - 6 degrees of freedom
  - 270mm working radius
  - Payload: ~250g (suitable for card handling)
  - ESP32-based M5Stack Core controller
  - Built-in servo control
  - Python/C++/Arduino API support
  - Product page: https://shop.elephantrobotics.com/products/mecharm-m5stack

#### **Alternative: Custom Build with M5Stack SERVO2 Module**
- **M5Stack SERVO2 Module** (PCA9685-based, 16 channels)
  - I2C address: 0x40-0x47 (adjustable via dial switch)
  - 16-channel PWM controller
  - Direct I2C communication with M5Stack
  - Product: https://shop.m5stack.com/products/servo2-module-16-channels-13-2-pca9685

- **Servo Requirements:**
  - Precision: ±0.1mm positioning accuracy
  - Repeatability: ±0.05mm
  - Servo communication: I2C, RS485, or PWM
  - Position feedback encoders
  - Recommended: Bus servos with position feedback

### 3. End Effector (Gripper)
- Soft gripper or vacuum gripper for card handling
- Force sensing to prevent card damage
- Swipe mechanism or contact plate for contactless

### 4. Additional Hardware
- Precision XYZ calibration plate
- Lighting setup (consistent illumination for vision)
- Card holder/dispenser mechanism
- Mounting frame with vibration dampening

## Software Architecture

### 1. Control System Layer

#### A. Arm Control (M5Stack/Arduino)
```cpp
// Core components needed:
- Kinematics engine (forward/inverse kinematics)
- Motion planning (trajectory generation)
- Servo controller library (PCA9685, custom drivers)
- Position calibration system
- Safety limits and collision detection
```

#### B. Vision Processing
```python
# Computer Vision Pipeline:
- Camera calibration (intrinsic/extrinsic parameters)
- Object detection (terminal buttons, card slots, screens)
- OCR for screen text verification
- Color detection for LED status
- Aruco markers for spatial calibration
- Template matching for UI elements
```

### 2. Test Automation Framework

#### A. Test Case Structure
```yaml
test_case:
  id: "L3_CONTACT_EMV_PURCHASE"
  type: "L3_UL_CERTIFICATION"
  steps:
    - action: "locate_terminal"
      vision: true
    - action: "insert_card"
      coordinates: [x, y, z]
      approach_angle: [roll, pitch, yaw]
    - action: "wait_for_prompt"
      vision_verify: "APPROVED"
    - action: "remove_card"
```

#### B. Test Categories for L3 Testing
- **EMV Contact Transactions**
  - Chip card insertion (correct/incorrect orientation)
  - Dip and hold timing tests
  - Early card removal scenarios

- **Contactless Transactions**
  - Tap positioning and timing
  - Multiple rapid taps
  - Card proximity variations

- **Magnetic Stripe**
  - Swipe speed variations (slow, normal, fast)
  - Swipe angle tests
  - Multiple swipe attempts

- **PIN Entry**
  - Accurate button pressing
  - PIN obscurity verification
  - Timeout scenarios

- **Screen Interaction**
  - Menu navigation
  - Signature capture (if applicable)
  - Receipt confirmation

### 3. Integration Layer

#### A. UL Tool Integration
```python
# Interface with UL certification tools:
- Serial/USB communication with UL test equipment
- Test result synchronization
- Automated report generation
- Script execution coordination
- Error injection capabilities
```

#### B. Payment Terminal Communication
- Terminal API integration (if available)
- Screen scraping via vision
- Receipt printer monitoring
- Transaction log parsing

### 4. Precision Control System

#### A. Calibration Requirements
```python
calibration_specs = {
    "spatial_accuracy": "±0.5mm",  # For card slot insertion
    "angular_accuracy": "±1°",      # For swipe angles
    "timing_precision": "±10ms",    # For tap timing
    "force_control": "10-100g",     # Gripper force
    "repeatability": "±0.1mm"       # Position consistency
}
```

#### B. Calibration Procedures
1. **Camera-to-Arm Calibration**
   - Hand-eye calibration using checkerboard/Aruco
   - Transform matrix calculation
   - Validation with known targets

2. **Terminal Registration**
   - Detect terminal position via vision
   - Map button locations (3D coordinates)
   - Store card slot entry points
   - Calibrate swipe path

3. **Dynamic Recalibration**
   - Periodic validation markers
   - Temperature drift compensation
   - Wear compensation

### 5. Test Execution Engine

#### A. Core Components
```python
class PaymentTestController:
    def __init__(self):
        self.arm_controller = RoboArmController()
        self.vision_system = VisionProcessor()
        self.ul_interface = ULToolInterface()
        self.test_validator = TestValidator()

    def execute_test_suite(self, test_cases):
        # Load test cases
        # Initialize terminal
        # Execute each test
        # Validate results
        # Generate reports
```

#### B. Test Flow
1. **Pre-Test Setup**
   - Arm homing/calibration
   - Terminal power-on verification
   - Camera alignment check
   - Load test cards

2. **Test Execution**
   - Vision-guided terminal location
   - Action sequence execution
   - Real-time monitoring
   - Error detection and recovery

3. **Post-Test Validation**
   - Result comparison with expected outcomes
   - Screenshot/video capture
   - Transaction log analysis
   - UL tool result parsing

## M5Stack Open Source Resources & Libraries

### 1. Robotic Arm Control Libraries

#### **pymycobot - Official Python API** (RECOMMENDED)
- **Repository:** https://github.com/elephantrobotics/pymycobot
- **Description:** Official Python API for ElephantRobotics products including mechArm 270
- **Installation:** `pip install pymycobot --upgrade`
- **License:** MIT
- **Stats:** 176 stars, 96 releases, active development

**Key Features:**
```python
from pymycobot import MechArm270

# Initialize connection (serial port)
mc = MechArm270('COM3')  # or '/dev/ttyUSB0' on Linux

# Movement Control
mc.send_angles([0, 0, 0, 0, 0, 0], 50)  # All joints to 0°, speed 50
mc.send_coords([200, 0, 150, 0, 0, 0], 50, 1)  # XYZ + rotation, linear mode

# Coordinate reading
angles = mc.get_angles()  # Returns [j1, j2, j3, j4, j5, j6]
coords = mc.get_coords()  # Returns [x, y, z, rx, ry, rz]

# Gripper control
mc.set_gripper_value(50, 50)  # 50% open, speed 50
mc.is_gripper_moving()  # Check motion status

# Synchronous (blocking) operations
mc.sync_send_angles([10, 20, 30, 0, 0, 0], 50, timeout=15)
mc.is_in_position([10, 20, 30, 0, 0, 0], 0)  # Verify arrival

# System status
mc.is_controller_connected()  # Returns 1=success
mc.power_on()
```

**Documentation:**
- Full API: https://github.com/elephantrobotics/pymycobot/blob/main/docs/MechArm_270_en.md
- Official Guide: https://docs.elephantrobotics.com/docs/mecharm-m5-en/7-ApplicationBasePython/

#### **M5Stack Servo Driver Library**
- **Repository:** https://github.com/tomorrow56/M5Stack_Servo_Driver
- **Description:** PCA9685 Servo Driver Shield for M5Stack
- **Requirements:** Adafruit PWM Servo Driver Library
- **I2C Address:** 0x72 (configurable)

**Usage:**
```cpp
#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>

Adafruit_PWMServoDriver pwm = Adafruit_PWMServoDriver(0x72);

void setup() {
  pwm.begin();
  pwm.setPWMFreq(50);  // 50Hz for servos
}

void loop() {
  pwm.setPWM(0, 0, angleToPulse(90));  // Set servo 0 to 90°
}

int angleToPulse(int ang) {
  return map(ang, 0, 180, 150, 600);  // Map angle to pulse width
}
```

### 2. Inverse Kinematics Libraries for ESP32/Arduino

#### **LluisV/Kinematics Library** (RECOMMENDED)
- **Repository:** https://github.com/LluisV/Kinematics
- **Description:** Lightweight C++ kinematics library using Denavit-Hartenberg parameters
- **Platform:** Arduino, ESP32, microcontrollers
- **Dependencies:** ArduinoEigen library

**Features:**
- Forward kinematics
- Inverse kinematics (Jacobian-based iterative method)
- Jacobian matrix computation
- End-effector pose estimation
- Joint limit enforcement

**Usage Example:**
```cpp
#include "DH.h"
#include "Kinematics.h"

DH robot(6);  // 6-axis robot

void setup() {
  // Define DH parameters for each joint
  robot.setJointParameters(0, 0, d1, a1, alpha1, REVOLUTE);
  robot.setJointParameters(1, 0, d2, a2, alpha2, REVOLUTE);
  // ... configure all 6 joints

  // Set joint limits
  robot.setJointLimits(0, -180, 180);
  robot.setJointLimits(1, -90, 90);
  // ... set limits for all joints
}

void loop() {
  // Forward kinematics
  Eigen::Matrix4f T = forward_kinematics(robot);

  // Inverse kinematics
  Eigen::Matrix4f target;
  target.setIdentity();
  target(0, 3) = 200;  // X position
  target(1, 3) = 150;  // Y position
  target(2, 3) = 100;  // Z position

  Eigen::VectorXf solution(6);
  bool success = inverse_kinematics(robot, target, solution, 0.001, 100);

  if (success) {
    // Apply solution to servos
    for (int i = 0; i < 6; i++) {
      moveServo(i, solution(i));
    }
  }
}
```

#### **kousheekc/Kinematics Library**
- **Repository:** https://github.com/kousheekc/Kinematics
- **Features:** Matrix manipulation, Jacobian, Newton-Raphson IK solver
- **Platform:** Arduino Due tested

### 3. Vision/Camera Integration

#### **M5Stack-Camera Repository**
- **Repository:** https://github.com/m5stack/M5Stack-Camera
- **Supported Models:** ESP32CAM, M5Camera A/B, M5CameraX, M5CameraF
- **Features:** Face recognition, QR code detection, WiFi streaming

**Camera Capture:**
```cpp
#include "esp_camera.h"

void setup() {
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  // ... configure all pins
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_VGA;

  esp_camera_init(&config);
}

void loop() {
  camera_fb_t * fb = esp_camera_fb_get();
  if (fb) {
    // Process frame: fb->buf (buffer), fb->len (length)
    processFrame(fb->buf, fb->len);
    esp_camera_fb_return(fb);
  }
}
```

**OpenCV Integration (Python):**
```python
import cv2
import requests
import numpy as np

# ESP32-CAM streaming
stream_url = "http://192.168.1.100:81/stream"

while True:
    response = requests.get(stream_url, stream=True)
    bytes_data = bytes()
    for chunk in response.iter_content(chunk_size=1024):
        bytes_data += chunk
        a = bytes_data.find(b'\xff\xd8')  # JPEG start
        b = bytes_data.find(b'\xff\xd9')  # JPEG end
        if a != -1 and b != -1:
            jpg = bytes_data[a:b+2]
            bytes_data = bytes_data[b+2:]
            frame = cv2.imdecode(np.frombuffer(jpg, dtype=np.uint8), cv2.IMREAD_COLOR)

            # Computer vision processing
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            # OCR, object detection, etc.

            cv2.imshow('M5Camera', frame)
            if cv2.waitKey(1) == 27:
                break
```

**Resources:**
- ESP32-CAM Python Stream Example: https://m5stack.hackster.io/onedeadmatch/esp32-cam-python-stream-opencv-example-1cc205
- UnitCAM Docs: https://docs.m5stack.com/en/unit/unit_cam

### 4. Complete Project Examples

#### **M5Stack Robotic Arm Projects**
1. **M5StickC Plus RobotArm** - 4-axis velocity controlled arm
   - https://github.com/Sarah-C/M5Stack_M5StickC_Plus_RobotArm

2. **Robotic Arm Using M5Stack** (Hackster.io)
   - Real-time control with M5Core2, 8Angle, 8Servos modules
   - https://www.hackster.io/xap1/robotic-arm-using-m5stack-de1fbc

3. **M5Stack Plotclock** - Servo coordination demo
   - Demonstrates multi-servo precision control

### 5. Related Open Source Tools

#### **General 6-Axis Robotic Arm Resources**
1. **6AxisRoboticArm** (Arduino + PCA9685)
   - https://github.com/Juulbl/6AxisRoboticArm

2. **RobotControl** (6-axis PWM servo control)
   - https://github.com/mechiris/RobotControl

3. **6-Axis-Desktop-Robotic-Arm-Raspberry-Pi**
   - Web interface control
   - https://github.com/custom-build-robots/6-Axis-Desktop-Robotic-Arm-Raspberry-Pi

## Technical Stack

### Firmware (M5Stack)
- **Framework:** Arduino/ESP-IDF
- **Libraries:**
  - **pymycobot** (if using mechArm 270) - Python API
  - **M5Stack library** - Core functionality
  - **Adafruit_PWMServoDriver** - PCA9685 servo control
  - **Wire.h** - I2C communication
  - **Kinematics** (LluisV or kousheekc) - IK/FK calculations
  - **esp_camera** - Camera integration
  - WiFi/MQTT for remote control

### Vision & AI (Host PC/Edge Device)
- **Language:** Python 3.9+
- **Libraries:**
  - OpenCV (computer vision)
  - TensorFlow/PyTorch (ML for button detection)
  - OCR: Tesseract/EasyOCR
  - NumPy/SciPy (mathematics)

### Test Automation
- **Framework:** pytest, Robot Framework, or custom
- **Tools:**
  - YAML/JSON for test case definitions
  - SQLite/PostgreSQL for results storage
  - Grafana for monitoring
  - Jenkins/GitLab CI for continuous testing

### Communication
- **Protocols:**
  - MQTT (robot control commands)
  - REST API (test orchestration)
  - WebSocket (real-time monitoring)
  - Serial (UL tool communication)

## Key Challenges & Solutions

### 1. Precision Requirements
**Challenge:** Card insertion requires <1mm accuracy
**Solution:**
- High-resolution encoders on servos
- Visual servoing (vision-in-the-loop control)
- Fine-tuning with PID controllers
- Compliance mechanism in gripper

### 2. Terminal Variability
**Challenge:** Different POS terminal models/layouts
**Solution:**
- Template library for terminal types
- Adaptive vision-based localization
- Configuration profiles per terminal model
- Self-learning button detection

### 3. Timing Precision
**Challenge:** Contactless tap timing critical
**Solution:**
- Real-time OS or bare-metal control
- Hardware timers for critical sequences
- Synchronization with UL tool
- Timestamp logging at microsecond level

### 4. Test Reliability
**Challenge:** 99%+ repeatability required for certification
**Solution:**
- Automated error recovery
- Redundant verification (vision + sensors)
- Environmental monitoring
- Statistical process control

## L3 Testing Specific Requirements

### UL Certification Tool Integration
1. **Test Script Synchronization**
   - UL tool initiates test sequence
   - Robot executes physical actions
   - Results fed back to UL tool
   - Automated pass/fail determination

2. **Required Test Scenarios**
   - Cardholder verification methods (CVM)
   - Transaction amount variations
   - Decline handling
   - Timeout scenarios
   - Multi-application card selection
   - Offline transaction processing

3. **Data Collection**
   - APDUs (Application Protocol Data Units)
   - Terminal logs
   - Transaction receipts
   - Error codes
   - Timing measurements

### Compliance Validation
- EMV L3 certification test cases (1000+ scenarios)
- PCI PTS compliance checks
- Contactless L3 specifications (if applicable)
- Regional scheme requirements (Visa, Mastercard, etc.)

## Development Roadmap

### Phase 1: Basic Control (Weeks 1-4)
- [ ] M5Stack arm assembly and servo control
- [ ] Basic kinematics implementation
- [ ] Manual joystick control interface
- [ ] Safety limits implementation

### Phase 2: Vision Integration (Weeks 5-8)
- [ ] Camera calibration
- [ ] Terminal detection
- [ ] Button/slot localization
- [ ] Hand-eye calibration

### Phase 3: Automated Actions (Weeks 9-12)
- [ ] Card insertion/removal
- [ ] Button pressing
- [ ] Swipe mechanism
- [ ] Tap positioning

### Phase 4: Test Framework (Weeks 13-16)
- [ ] Test case parser
- [ ] Execution engine
- [ ] Result validation
- [ ] Report generation

### Phase 5: UL Integration (Weeks 17-20)
- [ ] UL tool communication
- [ ] Test synchronization
- [ ] Full L3 test suite
- [ ] Certification readiness

## Example Test Case: EMV Contact Purchase

```yaml
test_id: "EMV_CONTACT_PURCHASE_001"
description: "Basic EMV chip purchase transaction"
certification_level: "L3"
tool: "UL_TEST_SUITE"

preconditions:
  - terminal_state: "IDLE"
  - card_type: "EMV_VISA_CREDIT"
  - transaction_amount: "10.00"

steps:
  - step: 1
    action: "locate_terminal"
    method: "vision_detection"
    verify: "terminal_detected"

  - step: 2
    action: "position_card"
    coordinates: "terminal.chip_slot"
    orientation: "chip_forward"

  - step: 3
    action: "insert_card"
    speed: "moderate"  # 50mm/s
    depth: "full_insertion"
    verify_vision: "INSERT_CARD_PROMPT_CLEARED"

  - step: 4
    action: "wait_for_prompt"
    expected: "PLEASE_WAIT"
    timeout: 5000  # ms

  - step: 5
    action: "verify_screen"
    expected_text: ["APPROVED", "REMOVE_CARD"]
    method: "OCR"

  - step: 6
    action: "remove_card"
    speed: "moderate"
    verify_vision: "TRANSACTION_COMPLETE"

  - step: 7
    action: "ul_tool_verify"
    expected_result: "PASS"

expected_outcome:
  transaction_result: "APPROVED"
  apdu_sequence: "valid_emv_flow"
  ul_test_status: "PASS"

cleanup:
  - return_to_home_position
  - log_results
  - prepare_for_next_test
```

## Practical Implementation Architecture

### System Overview
```
┌─────────────────────────────────────────────────────────────┐
│                     Host PC (Python)                         │
│  ┌────────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │ Test Executor  │  │ Vision AI    │  │ UL Tool Bridge  │  │
│  │   (pytest)     │  │  (OpenCV)    │  │   (Serial)      │  │
│  └────────┬───────┘  └──────┬───────┘  └────────┬────────┘  │
│           │                 │                     │           │
└───────────┼─────────────────┼─────────────────────┼──────────┘
            │                 │                     │
    ┌───────▼─────────────────▼─────────────────────▼──────┐
    │              MQTT Broker / REST API                   │
    └───────┬─────────────────┬─────────────────────┬───────┘
            │                 │                     │
┌───────────▼─────┐  ┌────────▼────────┐  ┌────────▼────────┐
│  mechArm 270    │  │  M5Camera/      │  │  UL Test Tool   │
│  (M5Stack Core) │  │  ESP32-CAM      │  │  (Hardware)     │
│                 │  │                 │  │                 │
│  - pymycobot    │  │  - WiFi Stream  │  │  - Serial Conn  │
│  - Servo Control│  │  - JPEG/HTTP    │  │  - APDU Monitor │
│  - Gripper      │  │  - Resolution   │  │  - Result Sync  │
└─────────────────┘  └─────────────────┘  └─────────────────┘
         │                    │
         └──────┬─────────────┘
                ▼
    ┌───────────────────────┐
    │   POS Terminal        │
    │   (Test Target)       │
    └───────────────────────┘
```

### Integration Code Example

#### 1. Main Test Controller (Python)
```python
import cv2
import numpy as np
from pymycobot import MechArm270
import serial
import paho.mqtt.client as mqtt
import pytesseract
import yaml

class POSTestingRobot:
    def __init__(self, arm_port='/dev/ttyUSB0', camera_url='http://192.168.1.100:81/stream'):
        # Initialize robotic arm
        self.arm = MechArm270(arm_port)
        self.arm.power_on()

        # Initialize camera stream
        self.camera_url = camera_url
        self.camera_stream = None

        # Terminal calibration data
        self.terminal_position = None
        self.card_slot_coords = None
        self.button_positions = {}

        # UL tool interface
        self.ul_serial = serial.Serial('/dev/ttyUSB1', 115200)

    def calibrate_terminal(self):
        """Use vision to locate terminal and calibrate positions"""
        frame = self.capture_frame()

        # Detect terminal using computer vision
        # (ArUco markers or template matching)
        terminal_corners = self.detect_terminal(frame)

        # Calculate 3D coordinates using hand-eye calibration
        self.terminal_position = self.camera_to_robot_coords(terminal_corners)

        # Locate card slot
        slot_position = self.detect_card_slot(frame)
        self.card_slot_coords = self.camera_to_robot_coords(slot_position)

        # Map button positions
        buttons = self.detect_buttons(frame)
        for btn_label, btn_pos in buttons.items():
            self.button_positions[btn_label] = self.camera_to_robot_coords(btn_pos)

        print(f"✓ Terminal calibrated at {self.terminal_position}")
        print(f"✓ Card slot at {self.card_slot_coords}")
        print(f"✓ Buttons mapped: {len(self.button_positions)}")

    def insert_card(self, approach_angle=[0, 0, 0]):
        """Insert card into terminal chip slot"""
        # Pre-insertion position (5cm away)
        pre_insert = self.card_slot_coords.copy()
        pre_insert[2] += 50  # Z-axis offset

        # Move to pre-insertion position
        self.arm.sync_send_coords(pre_insert + approach_angle, speed=30, mode=1)

        # Close gripper on card
        self.arm.set_gripper_value(80, 50)  # 80% closed
        time.sleep(0.5)

        # Insert card (linear motion)
        self.arm.sync_send_coords(self.card_slot_coords + approach_angle, speed=20, mode=1)

        # Verify insertion via vision
        if self.verify_card_inserted():
            print("✓ Card inserted successfully")
            return True
        else:
            print("✗ Card insertion failed")
            return False

    def remove_card(self):
        """Remove card from terminal"""
        # Get current position
        current_pos = self.arm.get_coords()

        # Pull out (reverse Z direction)
        exit_pos = current_pos.copy()
        exit_pos[2] += 50

        self.arm.sync_send_coords(exit_pos, speed=20, mode=1)

        # Open gripper
        self.arm.set_gripper_value(10, 50)

        return self.verify_card_removed()

    def press_button(self, button_label):
        """Press a specific button on terminal"""
        if button_label not in self.button_positions:
            raise ValueError(f"Button '{button_label}' not calibrated")

        btn_coords = self.button_positions[button_label]

        # Approach position (2cm above button)
        approach = btn_coords.copy()
        approach[2] += 20

        # Move to approach
        self.arm.sync_send_coords(approach, speed=40, mode=1)

        # Press down
        self.arm.sync_send_coords(btn_coords, speed=10, mode=1)
        time.sleep(0.2)  # Hold for 200ms

        # Release
        self.arm.sync_send_coords(approach, speed=20, mode=1)

        print(f"✓ Pressed button: {button_label}")

    def swipe_card(self, speed_mm_s=50):
        """Perform magnetic stripe swipe"""
        # Swipe start and end positions
        swipe_start = self.terminal_position.copy()
        swipe_start[1] -= 80  # 8cm to the left

        swipe_end = self.terminal_position.copy()
        swipe_end[1] += 80  # 8cm to the right

        # Execute swipe with controlled speed
        self.arm.sync_send_coords(swipe_start, speed=60, mode=1)
        time.sleep(0.3)

        # Calculate time based on desired swipe speed
        distance = 160  # mm
        swipe_time = distance / speed_mm_s
        speed_param = int(100 * (50 / speed_mm_s))  # Map to servo speed

        self.arm.send_coords(swipe_end, speed_param, mode=1)
        time.sleep(swipe_time)

        print(f"✓ Card swiped at {speed_mm_s}mm/s")

    def tap_contactless(self, hold_time_ms=150):
        """Perform contactless tap"""
        tap_position = self.terminal_position.copy()
        tap_position[2] = self.terminal_position[2] + 30  # 3cm above terminal

        # Quick tap motion
        self.arm.sync_send_coords(tap_position, speed=80, mode=1)
        time.sleep(hold_time_ms / 1000.0)

        # Move away
        tap_position[2] += 100
        self.arm.sync_send_coords(tap_position, speed=80, mode=1)

        print(f"✓ Contactless tap ({hold_time_ms}ms)")

    def capture_frame(self):
        """Capture current camera frame"""
        response = requests.get(self.camera_url, stream=True)
        bytes_data = bytes()
        for chunk in response.iter_content(chunk_size=1024):
            bytes_data += chunk
            a = bytes_data.find(b'\xff\xd8')
            b = bytes_data.find(b'\xff\xd9')
            if a != -1 and b != -1:
                jpg = bytes_data[a:b+2]
                frame = cv2.imdecode(np.frombuffer(jpg, dtype=np.uint8), cv2.IMREAD_COLOR)
                return frame

    def read_screen_text(self):
        """OCR to read terminal screen"""
        frame = self.capture_frame()

        # Crop to screen area
        screen_roi = self.extract_screen_region(frame)

        # Preprocess for OCR
        gray = cv2.cvtColor(screen_roi, cv2.COLOR_BGR2GRAY)
        thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]

        # OCR
        text = pytesseract.image_to_string(thresh)
        return text.strip()

    def verify_transaction_result(self, expected_result="APPROVED"):
        """Verify transaction result on screen"""
        screen_text = self.read_screen_text()

        if expected_result in screen_text:
            print(f"✓ Transaction result: {expected_result}")
            return True
        else:
            print(f"✗ Expected '{expected_result}', got: {screen_text}")
            return False

    def execute_test_case(self, test_file):
        """Execute a YAML-defined test case"""
        with open(test_file, 'r') as f:
            test = yaml.safe_load(f)

        print(f"\n{'='*60}")
        print(f"Executing: {test['test_id']}")
        print(f"Description: {test['description']}")
        print(f"{'='*60}\n")

        # Sync with UL tool
        self.ul_serial.write(f"START_TEST:{test['test_id']}\n".encode())

        # Execute each step
        for step in test['steps']:
            step_num = step['step']
            action = step['action']

            print(f"Step {step_num}: {action}")

            if action == "locate_terminal":
                self.calibrate_terminal()

            elif action == "insert_card":
                self.insert_card()

            elif action == "remove_card":
                self.remove_card()

            elif action == "verify_screen":
                result = self.verify_transaction_result(step['expected_text'][0])
                if not result:
                    return False

            elif action == "press_button":
                self.press_button(step['button'])

            elif action == "swipe_card":
                self.swipe_card(step.get('speed', 50))

            elif action == "tap_contactless":
                self.tap_contactless(step.get('hold_time', 150))

            time.sleep(step.get('wait', 0.5))

        # Get result from UL tool
        ul_result = self.ul_serial.readline().decode().strip()

        print(f"\n{'='*60}")
        print(f"Test Result: {ul_result}")
        print(f"{'='*60}\n")

        return ul_result == "PASS"


# Usage Example
if __name__ == "__main__":
    robot = POSTestingRobot(
        arm_port='/dev/ttyUSB0',
        camera_url='http://192.168.1.100:81/stream'
    )

    # Run initial calibration
    robot.calibrate_terminal()

    # Execute L3 test suite
    test_results = []
    test_cases = [
        'tests/emv_contact_purchase.yaml',
        'tests/emv_contact_decline.yaml',
        'tests/contactless_tap.yaml',
        'tests/mag_stripe_swipe.yaml',
    ]

    for test_case in test_cases:
        result = robot.execute_test_case(test_case)
        test_results.append((test_case, result))

    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    for test, result in test_results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{status} - {test}")

    pass_rate = sum(r for _, r in test_results) / len(test_results) * 100
    print(f"\nPass Rate: {pass_rate:.1f}%")
```

#### 2. Vision Processing Module
```python
import cv2
import numpy as np

class TerminalVisionProcessor:
    def __init__(self):
        # Camera calibration matrix (from calibration procedure)
        self.camera_matrix = None
        self.dist_coeffs = None

        # Hand-eye calibration (camera to robot transform)
        self.camera_to_robot_transform = None

        # ArUco detector for terminal markers
        self.aruco_dict = cv2.aruco.Dictionary_get(cv2.aruco.DICT_4X4_50)
        self.aruco_params = cv2.aruco.DetectorParameters_create()

    def detect_terminal(self, frame):
        """Detect terminal using ArUco markers"""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        corners, ids, _ = cv2.aruco.detectMarkers(gray, self.aruco_dict, parameters=self.aruco_params)

        if ids is not None and len(ids) >= 4:
            # Terminal marked with 4 ArUco markers at corners
            terminal_corners = self.order_corners(corners)
            return terminal_corners

        return None

    def detect_card_slot(self, frame):
        """Detect chip card slot position"""
        # Template matching or edge detection
        # Returns pixel coordinates of slot center
        pass

    def detect_buttons(self, frame):
        """Detect keypad buttons using ML or template matching"""
        # Could use pre-trained model or template matching
        # Returns dict: {'0': (x, y), '1': (x, y), ...}
        pass

    def camera_to_robot_coords(self, pixel_coords):
        """Convert 2D pixel coordinates to 3D robot coordinates"""
        # Use hand-eye calibration matrix
        # Returns [x, y, z, rx, ry, rz]
        pass
```

### Recommended Development Path

#### **Option 1: mechArm 270 (Easiest)**
1. Purchase mechArm 270 M5Stack ($1,299)
2. Install pymycobot: `pip install pymycobot`
3. Test basic control with Python
4. Add M5Camera for vision
5. Implement test framework

**Pros:** Fully integrated, proven hardware, good API
**Cons:** Higher cost, less customization

#### **Option 2: Custom Build (Most Flexible)**
1. Purchase M5Stack Core2 + SERVO2 Module
2. Build 6-axis arm with servos
3. Implement kinematics using LluisV/Kinematics library
4. Integrate ESP32-CAM
5. Create custom control firmware

**Pros:** Lower cost, full control, educational
**Cons:** More development time, calibration complexity

## Budget Estimate

### Option 1: mechArm 270 Solution (~$2,000-4,000)
| Component | Item | Cost |
|-----------|------|------|
| **Robotic Arm** | mechArm 270 M5Stack (includes gripper) | $1,299 |
| **Vision** | M5Camera or ESP32-CAM | $20-100 |
| **Host PC** | Laptop/Desktop for Python control | $500-1,500 |
| **Mounting** | Workstation/mounting plate | $150-300 |
| **Test Cards** | EMV test cards (contact/contactless) | $200-500 |
| **UL Tool** | Serial interface/adapter | $50-100 |
| **Accessories** | Cables, power supplies, misc | $100-200 |
| **TOTAL** | | **~$2,319-4,000** |

**Pros:**
- Ready to use out of the box
- Proven reliability
- Official support and documentation
- Python API included (pymycobot)

### Option 2: Custom Build Solution (~$800-2,500)
| Component | Item | Cost |
|-----------|------|------|
| **M5Stack Core** | M5Stack Core2 or CoreS3 | $50-80 |
| **Servo Module** | M5Stack SERVO2 (PCA9685) | $20-30 |
| **Servos** | 6x high-torque servos (MG996R or better) | $120-300 |
| **Mechanical** | Robotic arm frame kit (6-DOF) | $150-400 |
| **Gripper** | Servo gripper or pneumatic | $30-100 |
| **Vision** | ESP32-CAM or M5Camera | $10-100 |
| **Host PC** | Laptop/Desktop | $500-1,500 |
| **Mounting** | Base plate, clamps | $100-200 |
| **Test Cards** | EMV test cards | $200-500 |
| **Power** | Power supplies (12V/5V) | $40-80 |
| **Misc** | Wiring, connectors, tools | $50-150 |
| **TOTAL** | | **~$1,270-3,440** |

**Pros:**
- Lower initial cost
- Full customization
- Learning experience
- Scalable design

**Cons:**
- Longer development time (add 2-3 months)
- Requires mechanical assembly
- Calibration complexity
- No official support

### Software/Tools (~$0-10,000)
- **Open Source:** Python, OpenCV, pymycobot (Free)
- **UL L3 Test Tools:** $2,000-8,000 (depends on certification level)
- **Development Tools:** VS Code, Git (Free) or PyCharm Pro ($200/year)
- **Cloud Services:** AWS/Azure for ML training (Optional, $50-500/month)
- **Test Card Management System:** Custom or commercial ($0-2,000)

### Development Time Estimate

#### **Option 1: mechArm 270**
- **Phase 1:** Setup & Basic Control (1-2 weeks)
- **Phase 2:** Vision Integration (2-3 weeks)
- **Phase 3:** Test Automation (3-4 weeks)
- **Phase 4:** L3 Integration & Validation (4-6 weeks)
- **Total:** 10-15 weeks (2.5-4 months)
- **Team:** 1-2 engineers (1 robotics/vision, 1 test automation)

#### **Option 2: Custom Build**
- **Phase 1:** Assembly & Basic Control (3-4 weeks)
- **Phase 2:** Kinematics Implementation (2-3 weeks)
- **Phase 3:** Vision Integration (3-4 weeks)
- **Phase 4:** Test Automation (3-4 weeks)
- **Phase 5:** L3 Integration & Validation (4-6 weeks)
- **Total:** 15-21 weeks (4-5 months)
- **Team:** 2 engineers (1 robotics/firmware, 1 software/vision)

## References & Resources

### Official Documentation
- **EMV Level 3 Specification** - EMVCo (https://www.emvco.com)
- **PCI PTS Terminal Requirements** - PCI Security Standards Council
- **M5Stack Official Docs** - https://docs.m5stack.com
- **UL Test Tool Documentation** - Underwriters Laboratories

### M5Stack & Robotic Arm
- **mechArm 270 Product Page** - https://shop.elephantrobotics.com/products/mecharm-m5stack
- **pymycobot GitHub** - https://github.com/elephantrobotics/pymycobot
- **pymycobot MechArm API** - https://github.com/elephantrobotics/pymycobot/blob/main/docs/MechArm_270_en.md
- **Elephant Robotics Docs** - https://docs.elephantrobotics.com/docs/mecharm-m5-en/
- **M5Stack SERVO2 Module** - https://shop.m5stack.com/products/servo2-module-16-channels-13-2-pca9685
- **M5Stack Servo Driver** - https://github.com/tomorrow56/M5Stack_Servo_Driver

### Kinematics Libraries
- **LluisV/Kinematics** - https://github.com/LluisV/Kinematics (RECOMMENDED)
  - Lightweight C++ kinematics for Arduino/ESP32
  - Denavit-Hartenberg parameters, IK/FK, Jacobian
- **kousheekc/Kinematics** - https://github.com/kousheekc/Kinematics
  - Matrix manipulation, Newton-Raphson IK solver

### Vision & Camera
- **M5Stack-Camera Repository** - https://github.com/m5stack/M5Stack-Camera
- **ESP32-CAM OpenCV Example** - https://m5stack.hackster.io/onedeadmatch/esp32-cam-python-stream-opencv-example-1cc205
- **UnitCAM Documentation** - https://docs.m5stack.com/en/unit/unit_cam
- **OpenCV Documentation** - https://docs.opencv.org
- **ArUco Marker Detection** - https://docs.opencv.org/master/d5/dae/tutorial_aruco_detection.html
- **Hand-Eye Calibration** - https://github.com/IFL-CAMP/easy_handeye

### Example Projects
- **M5StickC Plus RobotArm** - https://github.com/Sarah-C/M5Stack_M5StickC_Plus_RobotArm
- **Robotic Arm Using M5Stack** - https://www.hackster.io/xap1/robotic-arm-using-m5stack-de1fbc
- **6AxisRoboticArm (Arduino)** - https://github.com/Juulbl/6AxisRoboticArm
- **RobotControl (6-axis PWM)** - https://github.com/mechiris/RobotControl

### Software Libraries
- **Adafruit PWM Servo Driver** - https://github.com/adafruit/Adafruit-PWM-Servo-Driver-Library
- **ArduinoEigen** - https://github.com/vancegroup/ArduinoEigen (for kinematics)
- **PyTesseract** - https://github.com/madmaze/pytesseract (OCR)
- **paho-mqtt** - https://github.com/eclipse/paho.mqtt.python (MQTT client)

### Technical References
- **Denavit-Hartenberg Convention** - https://en.wikipedia.org/wiki/Denavit%E2%80%93Hartenberg_parameters
- **Inverse Kinematics Tutorial** - https://www.nerpa.tech/posts/robotic-arm-inverse-kinematics-on-arduino/
- **PCA9685 Datasheet** - NXP Semiconductors
- **ROS (Robot Operating System)** - https://www.ros.org (for architecture reference)

## Quick Start Guide

### Immediate Next Steps (Week 1)

#### 1. **Make Hardware Decision**
   - [ ] Choose between mechArm 270 ($1,299) or custom build (~$800)
   - [ ] If mechArm: Order from https://shop.elephantrobotics.com/products/mecharm-m5stack
   - [ ] If custom: Order M5Stack Core2 + SERVO2 module + servos

#### 2. **Define POS Terminal Target**
   - [ ] Identify specific terminal model(s) for testing (e.g., Verifone VX520, Ingenico Move 5000)
   - [ ] Document terminal specifications (button layout, card slot dimensions)
   - [ ] Acquire or borrow terminal for development

#### 3. **Set Up Development Environment**
   ```bash
   # Install Python dependencies
   pip install pymycobot opencv-python numpy pytesseract pyyaml paho-mqtt pyserial

   # Install Arduino IDE (if custom build)
   # Download from: https://www.arduino.cc/en/software

   # Clone example repositories
   git clone https://github.com/elephantrobotics/pymycobot
   git clone https://github.com/m5stack/M5Stack-Camera
   git clone https://github.com/LluisV/Kinematics
   ```

#### 4. **Obtain L3 Testing Requirements**
   - [ ] Contact UL or certification body for test tool specifications
   - [ ] Acquire EMV L3 test case documentation
   - [ ] Procure test cards (contact, contactless, mag stripe)
   - [ ] Define communication protocol with UL tool

### Phase 1: Proof of Concept (Weeks 1-4)

#### Week 1-2: Basic Arm Control
- [ ] Unbox and assemble hardware
- [ ] Test basic movement with pymycobot (if mechArm) or servo library
- [ ] Implement home position and calibration routine
- [ ] Test gripper open/close operations
- [ ] Document workspace envelope

**Code to Test:**
```python
from pymycobot import MechArm270

mc = MechArm270('/dev/ttyUSB0')
mc.power_on()
mc.send_angles([0, 0, 0, 0, 0, 0], 50)  # Home position
mc.set_gripper_value(50, 50)  # Test gripper
```

#### Week 3: Vision Setup
- [ ] Set up M5Camera or ESP32-CAM
- [ ] Test WiFi streaming to host PC
- [ ] Implement frame capture in Python
- [ ] Test basic OpenCV operations (edge detection, template matching)

**Code to Test:**
```python
import cv2
import requests
import numpy as np

# Test camera stream
stream_url = "http://192.168.1.100:81/stream"
# Capture and display frames
```

#### Week 4: First Integration Test
- [ ] Position terminal in workspace
- [ ] Attempt manual card insertion (teach positions)
- [ ] Test vision-based terminal detection
- [ ] Record coordinates for card slot

### Phase 2: Automation (Weeks 5-12)

#### Milestones:
- [ ] Automated card insertion/removal
- [ ] Vision-guided button pressing
- [ ] OCR screen reading working
- [ ] First complete test case executed
- [ ] YAML test case parser implemented

### Phase 3: L3 Integration (Weeks 13-20)

#### Milestones:
- [ ] UL tool communication established
- [ ] 10 L3 test cases automated
- [ ] All test cases automated
- [ ] Pass rate >95%
- [ ] Ready for certification testing

---

## FAQ

**Q: Can this really achieve ±0.5mm precision for card insertion?**
A: Yes, with proper calibration and visual servoing. The mechArm 270 has ±0.5mm repeatability. Visual feedback can close the loop for <0.5mm accuracy.

**Q: How long does calibration take?**
A: Initial hand-eye calibration: 1-2 hours. Per-terminal calibration: 5-10 minutes (automated after first setup).

**Q: Can it handle different terminal models?**
A: Yes, with a terminal detection database. Each terminal type needs one calibration session, then can be automatically recognized.

**Q: What about timing precision for contactless?**
A: Timing is controlled in Python (±10ms typical). For ±1ms precision, use M5Stack firmware with hardware timers.

**Q: Is vision really necessary?**
A: For single fixed terminal: No (teach positions work). For multiple terminals or L3 certification scale: Yes (automation and reliability).

---

**Document Status:** Ready for Implementation
**Last Updated:** 2025-11-06
**Version:** 2.0 (M5Stack Open Source Enhanced)
**Maintainer:** [Your Name/Team]
**Priority:** Exploration / Feasibility Validated
