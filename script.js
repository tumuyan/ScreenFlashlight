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
    const languageSelect = document.getElementById('language-select');
    const blinkToggleBtn = document.getElementById('blink-toggle');
    const blinkFrequencySlider = document.getElementById('blink-frequency');
    const frequencyValueDisplay = document.getElementById('frequency-value');
    const dutyCycleSlider = document.getElementById('duty-cycle');
    const dutyValueDisplay = document.getElementById('duty-value');
    const body = document.body;
    
    // 当前控制栏位置
    let currentPosition = 'right';
    // 控制栏是否隐藏
    let isPanelHidden = false;
    // 当前语言
    let currentLanguage = 'zh'; // 默认中文
    // 闪烁相关状态
    let isBlinking = false;
    let blinkInterval = null;
    let originalBackgroundColor = body.style.backgroundColor || '#ffffff';
    
    // 多语言翻译数据
    const translations = {
        zh: {
            title: '屏幕手电筒',
            colorPicker: '取色',
            position: '停靠位置:',
            top: '上',
            right: '右',
            bottom: '下',
            left: '左',
            language: '语言:',
            hidePanel: '隐藏控制栏',
            showPanel: '显示控制栏',
            blinkToggle: '启用闪烁',
            blinkFrequency: '频率:',
            dutyCycle: '占空比:'
        },
        en: {
            title: 'Screen Flashlight',
            colorPicker: 'Color',
            position: 'Position:',
            top: 'Top',
            right: 'Right',
            bottom: 'Bottom',
            left: 'Left',
            language: 'Language:',
            hidePanel: 'Hide Panel',
            showPanel: 'Show Panel',
            blinkToggle: 'Enable Blink',
            blinkFrequency: 'Frequency:',
            dutyCycle: 'Duty Cycle:'
        }
    };
    
    // 常用颜色数组 - 减少数量使布局更紧凑
    const quickColors = [
        '#ffffff', '#f5f5f5', '#e0e0e0', '#bdbdbd', '#9e9e9e', '#757575', '#616161', '#424242',
        '#212121', '#000000', '#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3',
        '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107',
        '#ff9800', '#ff5722', '#795548', '#607d8b', '#f06292', '#ce93d8', '#b39ddb', '#9fa8da'
    ];
    
    // 获取用户浏览器语言
    function getUserPreferredLanguage() {
        const browserLang = navigator.language || navigator.userLanguage;
        // 检查是否为中文环境
        if (browserLang.toLowerCase().includes('zh')) {
            return 'zh';
        }
        // 默认为英文
        return 'en';
    }
    
    // 切换语言
    function changeLanguage(lang) {
        currentLanguage = lang;
        
        // 更新页面标题
        const titleElement = document.querySelector('[data-i18n="title"]');
        if (titleElement) {
            document.title = translations[lang].title;
            titleElement.textContent = translations[lang].title;
        }
        
        // 更新所有带data-i18n属性的元素
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[lang][key]) {
                element.textContent = translations[lang][key];
            }
        });
        
        // 更新控制栏按钮文本
        if (isPanelHidden) {
            togglePanelBtn.innerHTML = '';
            toggleIcon.textContent = '👁️‍🗨️';
            togglePanelBtn.appendChild(toggleIcon);
            const textSpan = document.createElement('span');
            textSpan.textContent = ' ' + translations[lang].showPanel;
            togglePanelBtn.appendChild(textSpan);
        } else {
            togglePanelBtn.innerHTML = '';
            toggleIcon.textContent = '👁️';
            togglePanelBtn.appendChild(toggleIcon);
            const textSpan = document.createElement('span');
            textSpan.textContent = ' ' + translations[lang].hidePanel;
            togglePanelBtn.appendChild(textSpan);
        }
        
        // 更新语言下拉框选择
        languageSelect.value = lang;
        
        // 更新闪烁按钮文本（如果正在闪烁）
        if (isBlinking && blinkToggleBtn) {
            const textSpan = blinkToggleBtn.querySelector('span:not(.icon)');
            if (textSpan) {
                textSpan.textContent = ' ' + translations[lang].blinkToggle.replace('启用', '禁用').replace('Enable', 'Disable');
            }
        }
    }
    
    // 线性值转换为对数频率值
    function linearToLog(linearValue) {
      // 确保linearValue是浮点数
      const value = parseFloat(linearValue);
      console.log('线性输入值:', value);
      
      // 定义范围参数
      const minLinear = 0;
      const maxLinear = 100;
      const minLog = 0.1; // 0.1 Hz
      const maxLog = 300; // 300 Hz
      
      // 特殊情况处理 - 确保边界值准确
      if (value <= minLinear) return minLog;
      if (value >= maxLinear) return maxLog;
      
      // 计算线性百分比
      const linearPerc = (value - minLinear) / (maxLinear - minLinear);
      
      // 使用10为底的对数进行转换（更直观）
      const minLog10 = Math.log10(minLog);
      const maxLog10 = Math.log10(maxLog);
      const log10Value = minLog10 + linearPerc * (maxLog10 - minLog10);
      
      // 转换回线性值
      const result = Math.pow(10, log10Value);
      
      console.log('对数转换结果:', result);
      return result;
  }
    
    // 初始化频率滑块到特定频率
    function initFrequencySlider(targetFreq) {
        const minVal = 0.1; // 0.1 Hz
        const maxVal = 300; // 300 Hz
        const minPerc = Math.log10(minVal); // 使用与linearToLog相同的对数底数
        const maxPerc = Math.log10(maxVal);
        const range = maxPerc - minPerc;
        
        // 计算目标频率在对数空间中的百分比
        const targetLog = Math.log10(targetFreq);
        const percentage = (targetLog - minPerc) / range;
        
        // 确保百分比在0-1范围内
        const clampedPercentage = Math.max(0, Math.min(1, percentage));
        
        // 设置滑块值为浮点数，保留一位小数
        blinkFrequencySlider.value = (clampedPercentage * 100).toFixed(1);
        console.log('initFrequencySlider - 目标频率:', targetFreq, 'Hz, 滑块值:', blinkFrequencySlider.value);
    }
    
    // 更新滑块显示值
    function updateSliderDisplay() {
        // 直接获取滑块的线性值
        const linearValue = parseFloat(blinkFrequencySlider.value);
        console.log('updateSliderDisplay - 线性滑块值:', linearValue);
        
        // 使用linearToLog函数转换为实际频率
        const logFrequency = linearToLog(linearValue);
        console.log('updateSliderDisplay - 对数转换后频率:', logFrequency);
        
        const dutyCycle = dutyCycleSlider.value;
        
        // 根据需求修改频率显示逻辑：1-300范围取整数，小于1取小数
        let freqDisplay;
        if (logFrequency < 1) {
            // 小于1Hz时保留两位小数
            freqDisplay = logFrequency.toFixed(2);
        } else if (logFrequency <= 300) {
            // 1-300Hz范围取整数
            freqDisplay = Math.round(logFrequency);
        } else {
            // 大于300Hz的情况（理论上不会出现）
            freqDisplay = Math.round(logFrequency);
        }
        
        // 直接设置显示元素的文本内容
        frequencyValueDisplay.textContent = `${freqDisplay} Hz`;
        dutyValueDisplay.textContent = `${dutyCycle}%`;
        
        console.log('updateSliderDisplay - 显示频率值:', freqDisplay, 'Hz, 占空比:', dutyCycle, '%');
    }
    
    // 切换闪烁状态
    function toggleBlinking() {
        isBlinking = !isBlinking;
        
        if (isBlinking) {
            startBlinking();
            blinkToggleBtn.classList.add('active');
        } else {
            stopBlinking();
            blinkToggleBtn.classList.remove('active');
        }
    }
    
    // 开始闪烁
    function startBlinking() {
    stopBlinking(); // 先停止之前可能存在的闪烁
    
    // 保存当前背景色
    originalBackgroundColor = body.style.backgroundColor || colorPicker.value;
    
    const linearValue = parseFloat(blinkFrequencySlider.value);
    console.log('startBlinking - 滑块值:', linearValue);
    
    const frequency = linearToLog(linearValue);
    console.log('startBlinking - 目标频率:', frequency, 'Hz');
    
    const dutyCycle = parseFloat(dutyCycleSlider.value);
    
    const period = 1000 / frequency; // 周期（毫秒）
    const onTime = period * (dutyCycle / 100); // 亮的时间
    const offTime = period - onTime; // 灭的时间
    
    // 对于非常快的频率，需要限制最小时间间隔
    const minInterval = 5; // 最小5毫秒
    
    // 计算实际的亮灭时间，确保不低于最小间隔
    const actualOnTime = Math.max(onTime, minInterval);
    const actualOffTime = Math.max(offTime, minInterval);
    
    // 计算实际频率（考虑最小间隔限制）
    const actualFrequency = 1000 / (actualOnTime + actualOffTime);
    console.log(`目标频率: ${frequency.toFixed(2)} Hz, 实际频率: ${actualFrequency.toFixed(2)} Hz (受最小间隔限制)`);
    
    let isOn = true;
    
    // 使用单一interval方法确保高频闪烁稳定性
    let intervalTime = actualOnTime;
    
    blinkInterval = setInterval(() => {
        if (isOn) {
            body.style.backgroundColor = originalBackgroundColor; // 亮
            intervalTime = actualOffTime; // 下次使用灭的时间
        } else {
            body.style.backgroundColor = '#000000'; // 灭
            intervalTime = actualOnTime; // 下次使用亮的时间
        }
        isOn = !isOn;
        
        // 动态调整interval时间以确保准确的闪烁
        if (blinkInterval) {
            clearInterval(blinkInterval);
            blinkInterval = setInterval(arguments.callee, intervalTime);
        }
    }, intervalTime);
    
    // 更新按钮文本
    blinkToggleBtn.innerHTML = '';
    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.textContent = '🔴';
    blinkToggleBtn.appendChild(icon);
    const textSpan = document.createElement('span');
    textSpan.textContent = ' ' + translations[currentLanguage].blinkToggle.replace('启用', '禁用').replace('Enable', 'Disable');
    blinkToggleBtn.appendChild(textSpan);
}
    
    // 停止闪烁
    function stopBlinking() {
        isBlinking = false;
        
        if (blinkInterval) {
            clearInterval(blinkInterval);
            blinkInterval = null;
        }
        
        // 恢复原始背景色
        body.style.backgroundColor = originalBackgroundColor;
        colorPicker.value = originalBackgroundColor;
        
        // 更新按钮文本
        blinkToggleBtn.innerHTML = '';
        const icon = document.createElement('span');
        icon.className = 'icon';
        icon.textContent = '✨';
        blinkToggleBtn.appendChild(icon);
        const textSpan = document.createElement('span');
        textSpan.textContent = ' ' + translations[currentLanguage].blinkToggle;
        blinkToggleBtn.appendChild(textSpan);
    }
    
    // 重新开始闪烁（参数变化时）
    function restartBlinking() {
        startBlinking();
    }
    
    // 初始化显示/隐藏按钮位置
    updateShowPanelBtnPosition();
    
    // 初始化快速色盘
    initQuickColors();
    
    // 根据浏览器语言设置初始语言
    currentLanguage = getUserPreferredLanguage();
    changeLanguage(currentLanguage);
    
    // 初始化频率滑块到5Hz
    initFrequencySlider(5);
    
    // 初始化滑块显示值
    updateSliderDisplay();
    
    // 添加快速测试函数，验证最大频率显示
    function testMaxFrequencyDisplay() {
        console.log('\n=== 测试最大频率显示 ===');
        // 临时设置滑块到最大值
        blinkFrequencySlider.value = 100;
        // 立即更新显示
        updateSliderDisplay();
        // 500ms后恢复正常值，以便用户能看到最大值显示
        setTimeout(() => {
            initFrequencySlider(5);
            updateSliderDisplay();
        }, 500);
    }
    
    // 页面加载后短暂显示最大频率
    setTimeout(testMaxFrequencyDisplay, 1000);
    
    // 添加验证函数测试频率范围
    function verifyFrequencyRange() {
        console.log('=== 频率范围验证 ===');
        
        // 测试最小值
        const minSliderValue = 0;
        const minFreq = linearToLog(minSliderValue);
        console.log('滑块值0对应的频率:', minFreq, 'Hz');
        
        // 测试中间值
        const midSliderValue = 50;
        const midFreq = linearToLog(midSliderValue);
        console.log('滑块值50对应的频率:', midFreq, 'Hz');
        
        // 测试最大值
        const maxSliderValue = 100;
        const maxFreq = linearToLog(maxSliderValue);
        console.log('滑块值100对应的频率:', maxFreq, 'Hz');
        
        // 验证线性到对数的转换函数
        console.log('\n=== 转换函数验证 ===');
        for (let i = 0; i <= 100; i += 20) {
            const freq = linearToLog(i);
            console.log(`滑块值${i}对应的频率: ${freq.toFixed(2)} Hz`);
        }
    }
    
    // 立即运行验证函数
    verifyFrequencyRange();
    
    // 恢复初始值（如果验证过程中修改了）
    initFrequencySlider(5);
    updateSliderDisplay();
    
    // 更新频率滑块的视觉提示
    updateFrequencySliderVisual();
    
    // 颜色选择处理
    colorPicker.addEventListener('input', (e) => {
        const color = e.target.value;
        body.style.backgroundColor = color;
        updateControlPanelTheme(color);
        // 更新hex显示
        colorHexDisplay.textContent = color.toUpperCase();
    });
    
    // 添加颜色hex显示更新
    const colorHexDisplay = document.getElementById('color-hex-display');
    
    // 初始化颜色hex显示
    colorHexDisplay.textContent = colorPicker.value.toUpperCase();
    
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
    
    // 语言下拉框切换
    languageSelect.addEventListener('change', () => {
        const lang = languageSelect.value;
        changeLanguage(lang);
        // 更新滑块显示值
        updateSliderDisplay();
    });
    
    // 闪烁开关切换
    blinkToggleBtn.addEventListener('click', () => {
        toggleBlinking();
    });
    
    // 频率滑块变化 - 使用对数映射
    blinkFrequencySlider.addEventListener('input', () => {
        // 确保先更新显示，再更新视觉提示
        updateSliderDisplay();
        
        // 添加额外的直接更新，确保显示正确的值
        const linearValue = parseFloat(blinkFrequencySlider.value);
        const actualFreq = linearToLog(linearValue);
        let directDisplay;
        // 与updateSliderDisplay保持一致的格式化规则：1-300范围取整数，小于1取小数
        if (actualFreq < 1) {
            directDisplay = actualFreq.toFixed(2); // 小于1Hz保留两位小数
        } else if (actualFreq <= 300) {
            directDisplay = Math.round(actualFreq); // 1-300Hz取整数
        } else {
            directDisplay = Math.round(actualFreq); // 大于300Hz也取整数
        }
        
        // 直接设置显示元素，确保显示正确的转换后频率
        frequencyValueDisplay.textContent = `${directDisplay} Hz`;
        console.log('滑块事件处理 - 直接更新显示:', directDisplay, 'Hz');
        
        updateFrequencySliderVisual();
        if (isBlinking) {
            restartBlinking();
        }
    });
    
    // 为频率滑块添加视觉提示
    function updateFrequencySliderVisual() {
        // 只设置title属性，不干扰其他显示
        const linearValue = parseFloat(blinkFrequencySlider.value);
        const actualFreq = linearToLog(linearValue);
        
        // 设置滑块的title属性，鼠标悬停时显示实际频率，保持格式化一致性
        let titleFreqDisplay;
        if (actualFreq < 1) {
            titleFreqDisplay = actualFreq.toFixed(2); // 小于1Hz保留两位小数
        } else {
            titleFreqDisplay = Math.round(actualFreq); // 1Hz及以上取整数
        }
        blinkFrequencySlider.title = `当前频率: ${titleFreqDisplay} Hz`;
        
        console.log('updateFrequencySliderVisual - 滑块值:', linearValue, '频率:', actualFreq.toFixed(2), 'Hz');
        console.log('frequencyValueDisplay元素:', frequencyValueDisplay);
        console.log('frequencyValueDisplay当前内容:', frequencyValueDisplay.textContent);
    }
    

    
    // 占空比滑块变化
    dutyCycleSlider.addEventListener('input', () => {
        updateSliderDisplay();
        if (isBlinking) {
            restartBlinking();
        }
    });
    
    // 颜色变化时，如果正在闪烁，更新原始颜色
    colorPicker.addEventListener('change', () => {
        if (!isBlinking) {
            originalBackgroundColor = body.style.backgroundColor || colorPicker.value;
        }
    });
    
    // 快速颜色选择时，如果正在闪烁，更新原始颜色
    quickColorsGrid.addEventListener('click', (e) => {
        if (e.target.classList.contains('color-swatch') && !isBlinking) {
            originalBackgroundColor = e.target.dataset.color;
        }
        // 更新hex显示
        if (e.target.classList.contains('color-swatch')) {
            colorHexDisplay.textContent = e.target.dataset.color.toUpperCase();
        }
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
        // 使用多语言文本
        togglePanelBtn.innerHTML = '';
        togglePanelBtn.appendChild(toggleIcon);
        const textSpan = document.createElement('span');
        textSpan.textContent = ' ' + translations[currentLanguage].hidePanel;
        togglePanelBtn.appendChild(textSpan);
        isPanelHidden = false;
    }
    
    // 隐藏控制栏
    function hideControlPanel() {
        controlPanel.classList.add('hidden');
        showPanelBtn.classList.remove('hidden');
        toggleIcon.textContent = '👁️‍🗨️';
        // 使用多语言文本
        togglePanelBtn.innerHTML = '';
        togglePanelBtn.appendChild(toggleIcon);
        const textSpan = document.createElement('span');
        textSpan.textContent = ' ' + translations[currentLanguage].showPanel;
        togglePanelBtn.appendChild(textSpan);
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
                // 更新hex显示
                colorHexDisplay.textContent = selectedColor.toUpperCase();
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
    
    // 更新滑块显示值
    function updateSliderDisplay() {
        frequencyValueDisplay.textContent = `${blinkFrequencySlider.value} Hz`;
        dutyValueDisplay.textContent = `${dutyCycleSlider.value}%`;
    }
    
    // 切换闪烁状态
    function toggleBlinking() {
        if (isBlinking) {
            stopBlinking();
        } else {
            startBlinking();
        }
    }
    
    // 开始闪烁
    function startBlinking() {
        // 保存当前背景色
        originalBackgroundColor = body.style.backgroundColor || colorPicker.value;
        isBlinking = true;
        
        // 更新按钮文本
        blinkToggleBtn.innerHTML = '';
        const icon = document.createElement('span');
        icon.className = 'icon';
        icon.textContent = '🔴';
        blinkToggleBtn.appendChild(icon);
        const textSpan = document.createElement('span');
        textSpan.textContent = ' ' + translations[currentLanguage].blinkToggle.replace('启用', '禁用').replace('Enable', 'Disable');
        blinkToggleBtn.appendChild(textSpan);
        
        // 开始闪烁
        startBlinkInterval();
    }
    
    // 停止闪烁
    function stopBlinking() {
        isBlinking = false;
        
        // 清除闪烁间隔
        if (blinkInterval) {
            clearInterval(blinkInterval);
            blinkInterval = null;
        }
        
        // 恢复原始背景色
        body.style.backgroundColor = originalBackgroundColor;
        colorPicker.value = originalBackgroundColor;
        
        // 更新按钮文本
        blinkToggleBtn.innerHTML = '';
        const icon = document.createElement('span');
        icon.className = 'icon';
        icon.textContent = '✨';
        blinkToggleBtn.appendChild(icon);
        const textSpan = document.createElement('span');
        textSpan.textContent = ' ' + translations[currentLanguage].blinkToggle;
        blinkToggleBtn.appendChild(textSpan);
    }
    
    // 重启闪烁
    function restartBlinking() {
        if (blinkInterval) {
            clearInterval(blinkInterval);
            blinkInterval = null;
        }
        startBlinkInterval();
    }
    
    // 开始闪烁间隔
    function startBlinkInterval() {
        const frequency = parseFloat(blinkFrequencySlider.value); // Hz
        const dutyCycle = parseInt(dutyCycleSlider.value); // 百分比
        
        // 计算周期时间（毫秒）
        const period = 1000 / frequency;
        // 计算点亮时间和熄灭时间
        const onTime = (period * dutyCycle) / 100;
        const offTime = period - onTime;
        
        let isOn = true;
        
        // 设置闪烁
        blinkInterval = setInterval(() => {
            if (isOn) {
                // 点亮：显示原始颜色
                body.style.backgroundColor = originalBackgroundColor;
            } else {
                // 熄灭：显示黑色
                body.style.backgroundColor = '#000000';
            }
            isOn = !isOn;
        }, isOn ? onTime : offTime);
        
        // 立即执行一次以开始闪烁
        body.style.backgroundColor = originalBackgroundColor;
    }
});