document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const controlPanel = document.getElementById('control-panel');
    const colorPicker = document.getElementById('color-picker');
    const colorPickerBtn = document.getElementById('color-picker-btn');
    const togglePanelBtn = document.getElementById('toggle-panel');
    const toggleIcon = document.getElementById('toggle-icon');
    const showPanelBtn = document.getElementById('show-panel-btn');
    const quickColorsGrid = document.getElementById('quick-colors-grid');
    const positionBtns = document.querySelectorAll('.position-btn');
    const body = document.body;
    
    // 当前控制栏位置
    let currentPosition = 'right';
    // 控制栏是否隐藏
    let isPanelHidden = false;
    
    // 常用颜色数组 - 减少数量使布局更紧凑
    const quickColors = [
        '#ffffff', '#f5f5f5', '#e0e0e0', '#bdbdbd', '#9e9e9e', '#757575', '#616161', '#424242',
        '#212121', '#000000', '#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3',
        '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107',
        '#ff9800', '#ff5722', '#795548', '#607d8b', '#f06292', '#ce93d8', '#b39ddb', '#9fa8da'
    ];
    
    // 初始化显示/隐藏按钮位置
    updateShowPanelBtnPosition();
    
    // 初始化快速色盘
    initQuickColors();
    
    // 颜色选择处理
    colorPicker.addEventListener('input', (e) => {
        const color = e.target.value;
        body.style.backgroundColor = color;
        updateControlPanelTheme(color);
    });
    
    // 点击取色按钮直接触发颜色选择器
    colorPickerBtn.addEventListener('click', () => {
        colorPicker.click();
    });
    
    // 控制栏位置切换
    positionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // 移除所有按钮的active状态
            positionBtns.forEach(b => b.classList.remove('active'));
            // 添加当前按钮的active状态
            btn.classList.add('active');
            
            // 更新控制栏位置
            const newPosition = btn.getAttribute('data-position');
            updateControlPanelPosition(newPosition);
            
            // 如果控制栏是隐藏的，更新显示按钮位置
            if (isPanelHidden) {
                updateShowPanelBtnPosition();
            }
        });
    });
    
    // 切换控制栏显示/隐藏
    togglePanelBtn.addEventListener('click', () => {
        toggleControlPanel();
    });
    
    // 显示控制栏按钮点击事件
    showPanelBtn.addEventListener('click', () => {
        showControlPanel();
    });
    
    // 更新控制栏位置
    function updateControlPanelPosition(position) {
        // 移除旧位置类
        controlPanel.classList.remove(currentPosition);
        // 添加新位置类
        controlPanel.classList.add(position);
        // 更新当前位置
        currentPosition = position;
    }
    
    // 切换控制栏显示/隐藏
    function toggleControlPanel() {
        if (isPanelHidden) {
            showControlPanel();
        } else {
            hideControlPanel();
        }
    }
    
    // 显示控制栏
    function showControlPanel() {
        controlPanel.classList.remove('hidden');
        showPanelBtn.classList.add('hidden');
        toggleIcon.textContent = '👁️';
        togglePanelBtn.textContent = ' 隐藏控制栏';
        togglePanelBtn.prepend(toggleIcon);
        isPanelHidden = false;
    }
    
    // 隐藏控制栏
    function hideControlPanel() {
        controlPanel.classList.add('hidden');
        showPanelBtn.classList.remove('hidden');
        toggleIcon.textContent = '👁️‍🗨️';
        togglePanelBtn.textContent = ' 显示控制栏';
        togglePanelBtn.prepend(toggleIcon);
        isPanelHidden = true;
    }
    
    // 更新显示控制栏按钮位置
    function updateShowPanelBtnPosition() {
        // 重置所有位置类
        showPanelBtn.style.top = '';
        showPanelBtn.style.right = '';
        showPanelBtn.style.bottom = '';
        showPanelBtn.style.left = '';
        
        // 根据当前控制栏位置设置显示按钮位置
        switch (currentPosition) {
            case 'top':
                showPanelBtn.style.top = '20px';
                showPanelBtn.style.left = '20px';
                break;
            case 'right':
                showPanelBtn.style.top = '20px';
                showPanelBtn.style.right = '20px';
                break;
            case 'bottom':
                showPanelBtn.style.bottom = '20px';
                showPanelBtn.style.right = '20px';
                break;
            case 'left':
                showPanelBtn.style.bottom = '20px';
                showPanelBtn.style.left = '20px';
                break;
        }
    }
    
    // 根据背景色更新控制栏主题（深色/浅色）
    function updateControlPanelTheme(color) {
        // 计算颜色亮度
        const brightness = getColorBrightness(color);
        
        // 根据亮度切换深色/浅色主题
        if (brightness < 128) {
            body.classList.add('dark-bg');
        } else {
            body.classList.remove('dark-bg');
        }
    }
    
    // 获取颜色亮度（0-255）
    function getColorBrightness(hex) {
        // 移除#号
        hex = hex.replace('#', '');
        
        // 解析RGB值
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        // 计算亮度（基于人眼对RGB的敏感度）
        return (r * 0.299 + g * 0.587 + b * 0.114);
    }
    
    // 为移动设备添加触摸优化
    let touchStartTime = 0;
    let touchEndTime = 0;
    
    // 触摸开始
    controlPanel.addEventListener('touchstart', (e) => {
        touchStartTime = new Date().getTime();
    });
    
    // 触摸结束（处理点击，避免与滑动冲突）
    controlPanel.addEventListener('touchend', (e) => {
        touchEndTime = new Date().getTime();
        // 如果触摸时间很短，视为点击
        if (touchEndTime - touchStartTime < 200) {
            // 不阻止默认行为，让正常的按钮点击事件触发
        }
    });
    
    // 初始化快速色盘
    function initQuickColors() {
        // 清空色盘网格
        quickColorsGrid.innerHTML = '';
        
        // 生成颜色块
        quickColors.forEach(color => {
            const swatch = document.createElement('div');
            swatch.classList.add('color-swatch');
            swatch.style.backgroundColor = color;
            swatch.dataset.color = color;
            
            // 添加点击事件
            swatch.addEventListener('click', (e) => {
                const selectedColor = swatch.dataset.color;
                body.style.backgroundColor = selectedColor;
                colorPicker.value = selectedColor;
                updateControlPanelTheme(selectedColor);
            });
            
            quickColorsGrid.appendChild(swatch);
        });
    }
    
    // RGB转HSV
    function rgbToHsv(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, v = max;
        
        const d = max - min;
        s = max === 0 ? 0 : d / max;
        
        if (max === min) {
            h = 0;
        } else {
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        
        return { h, s, v };
    }
    
    // HSV转RGB
    function hsvToRgb(h, s, v) {
        let r, g, b;
        
        const i = Math.floor(h * 6);
        const f = h * 6 - i;
        const p = v * (1 - s);
        const q = v * (1 - f * s);
        const t = v * (1 - (1 - f) * s);
        
        switch (i % 6) {
            case 0: [r, g, b] = [v, t, p]; break;
            case 1: [r, g, b] = [q, v, p]; break;
            case 2: [r, g, b] = [p, v, t]; break;
            case 3: [r, g, b] = [p, q, v]; break;
            case 4: [r, g, b] = [t, p, v]; break;
            case 5: [r, g, b] = [v, p, q]; break;
        }
        
        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        };
    }
    
    // 十六进制转RGB
    function hexToRgb(hex) {
        hex = hex.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        return { r, g, b };
    }
    
    // RGB转十六进制
    function rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(x => {
            const hex = x.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('');
    }
    
    // 修改色相
    function changeHue(direction) {
        const currentColor = colorPicker.value;
        const rgb = hexToRgb(currentColor);
        const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
        
        // 调整色相（增减5度，范围0-360转换为0-1）
        const hueStep = 5 / 360;
        hsv.h += direction === 'right' ? hueStep : -hueStep;
        
        // 确保色相在0-1范围内
        if (hsv.h > 1) hsv.h -= 1;
        if (hsv.h < 0) hsv.h += 1;
        
        const newRgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
        const newColor = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
        
        body.style.backgroundColor = newColor;
        colorPicker.value = newColor;
        updateControlPanelTheme(newColor);
    }
    
    // 修改亮度
    function changeBrightness(direction) {
        const currentColor = colorPicker.value;
        const rgb = hexToRgb(currentColor);
        const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
        
        // 调整亮度（增减0.05）
        const brightnessStep = 0.05;
        hsv.v += direction === 'up' ? brightnessStep : -brightnessStep;
        
        // 确保亮度在0-1范围内
        hsv.v = Math.max(0, Math.min(1, hsv.v));
        
        const newRgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
        const newColor = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
        
        body.style.backgroundColor = newColor;
        colorPicker.value = newColor;
        updateControlPanelTheme(newColor);
    }
    
    // 添加键盘快捷键
    document.addEventListener('keydown', (e) => {
        // 阻止在输入框中按下方向键时的默认行为
        if (e.target.tagName === 'INPUT') return;
        
        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                changeHue('left');
                break;
            case 'ArrowRight':
                e.preventDefault();
                changeHue('right');
                break;
            case 'ArrowUp':
                e.preventDefault();
                changeBrightness('up');
                break;
            case 'ArrowDown':
                e.preventDefault();
                changeBrightness('down');
                break;
        }
    });
    
    // 窗口大小变化时更新控制栏位置
    window.addEventListener('resize', () => {
        if (isPanelHidden) {
            updateShowPanelBtnPosition();
        }
    });
    
    // 初始化：根据默认背景色设置主题
    updateControlPanelTheme(colorPicker.value);
});