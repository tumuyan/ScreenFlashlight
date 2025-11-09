# 屏幕手电筒 (Screen Flashlight)
这是一个AI构建的静态网页，从浏览器中打开就能把你的设备变成一个可调色的优质面光源。  
This is a static web page built by AI, which can turn your device into a high-quality color adjustable surface light source by opening it in a browser.  

## 功能特点

- **颜色选择**：通过取色器选择任意颜色
- **快速色盘**：提供常用颜色的快速选择网格
- **快捷键支持**：使用方向键快速调整颜色
  - 左右方向键：调整色相（循环变化）
  - 上下方向键：调整亮度（0-100%）
- **控制栏位置调整**：可将控制栏停靠在屏幕的上、右、下、左四个位置
- **控制栏显示/隐藏**：需要时可隐藏控制栏，获得更大的屏幕空间
- **智能主题适配**：根据背景色自动调整控制栏的深色/浅色主题
- **响应式设计**：适配各种屏幕尺寸

## 功能亮点

- **实时颜色调整**：颜色变化即时生效，无需刷新页面
- **循环色相调整**：左右方向键可以360°循环切换颜色色相
- **亮度渐变控制**：上下方向键可以精细调整颜色亮度
- **自动主题切换**：根据背景亮度自动切换控制栏主题，确保在任何颜色背景下都清晰可见
- **移动设备优化**：支持触摸操作，适配移动设备

## 使用方法

1. **颜色选择**：
   - 点击🎨按钮打开系统取色器选择颜色
   - 或直接在快速色盘中点击所需颜色
   - 或使用键盘方向键调整当前颜色

2. **控制栏位置**：
   - 点击位置按钮（上、右、下、左）调整控制栏停靠位置
   - 默认控制栏位于屏幕右侧

3. **显示/隐藏控制栏**：
   - 点击👁️按钮隐藏控制栏
   - 点击⚙️按钮重新显示控制栏

## 技术实现

- **HTML5**：提供页面结构
- **CSS3**：实现响应式设计和动画效果
- **JavaScript**：处理交互逻辑和颜色转换
- **颜色转换算法**：实现RGB与HSV颜色空间的转换，支持色相和亮度的精确调整

## 浏览器支持

本应用支持所有现代浏览器，包括但不限于：

- Chrome (推荐)
- Firefox
- Safari
- Edge
- Opera

## 使用场景

- **夜间阅读辅助**：提供柔和的背景光，减轻眼部疲劳
- **临时照明**：在光线不足的环境中作为临时光源
- **氛围营造**：创建特定颜色的环境氛围
- **摄影补光**：作为简单的补光工具
- **视觉测试**：测试屏幕颜色显示效果

---

# Screen Flashlight

## Project Introduction

Screen Flashlight is a simple and user-friendly web application that allows users to adjust their screen background color to use the screen as a temporary flashlight or ambient light. It's particularly useful for night reading, creating atmospheres, or as a temporary lighting tool.

## Features

- **Color Selection**: Choose any color using the color picker
- **Quick Color Palette**: Provides a grid of commonly used colors for quick selection
- **Keyboard Shortcuts**: Use arrow keys to quickly adjust colors
  - Left/Right Arrow Keys: Adjust hue (circular change)
  - Up/Down Arrow Keys: Adjust brightness (0-100%)
- **Control Panel Positioning**: Dock the control panel to the top, right, bottom, or left of the screen
- **Control Panel Show/Hide**: Hide the control panel when needed for more screen space
- **Smart Theme Adaptation**: Automatically adjust the control panel's dark/light theme based on background color
- **Responsive Design**: Adapt to various screen sizes

## Highlights

- **Real-time Color Adjustment**: Color changes take effect immediately without page refresh
- **Circular Hue Adjustment**: Left/right arrow keys allow 360° cyclic switching of color hue
- **Brightness Gradient Control**: Up/down arrow keys allow fine adjustment of color brightness
- **Automatic Theme Switching**: Automatically switches control panel theme based on background brightness, ensuring clear visibility on any color background
- **Mobile Device Optimization**: Supports touch operations and adapts to mobile devices

## Usage

1. **Color Selection**:
   - Click the 🎨 button to open the system color picker
   - Or click directly on the desired color in the quick color palette
   - Or use keyboard arrow keys to adjust the current color

2. **Control Panel Position**:
   - Click the position buttons (top, right, bottom, left) to adjust where the control panel docks
   - By default, the control panel is located on the right side of the screen

3. **Show/Hide Control Panel**:
   - Click the 👁️ button to hide the control panel
   - Click the ⚙️ button to show the control panel again

## Technical Implementation

- **HTML5**: Provides page structure
- **CSS3**: Implements responsive design and animation effects
- **JavaScript**: Handles interactive logic and color conversion
- **Color Conversion Algorithms**: Implements RGB to HSV color space conversion, supporting precise adjustment of hue and brightness

## Browser Support

This application supports all modern browsers, including but not limited to:

- Chrome (Recommended)
- Firefox
- Safari
- Edge
- Opera

## Use Cases

- **Night Reading Aid**: Provides soft background light to reduce eye fatigue
- **Temporary Lighting**: Serves as a temporary light source in low-light environments
- **Ambience Creation**: Creates specific color environments
- **Photography Fill Light**: Functions as a simple fill light tool
- **Visual Testing**: Tests screen color display effects