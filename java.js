// 1. 傳送某一段話給控制台
console.log('JavaScript已連結，準備進行互動...');

// 2. 核心修正：利用一次性的滑鼠移動或觸控事件來觸發 prompt，100% 破解日曆鎖死 Bug
function askNameOnce() {
    let visitorname = prompt('你好，我是你的助理，請問我應該要怎麼稱呼您：');

    if (visitorname === '' || visitorname === null){
        visitorname = '訪客';
    }

    window.alert('Hello ' + visitorname + '，歡迎來到我的網站！');

    // 動態更新網頁上的姓名
    const logoElement = document.getElementById('main-logo');
    const titleElement = document.getElementById('hero-title');
    if (logoElement) logoElement.innerText = visitorname + "'s Website";
    if (titleElement) titleElement.innerHTML = `我的未來，由<span class="highlight">${visitorname}</span>主宰`;

    // 觸發完畢後，移除這些監聽器，確保彈窗只會跳出一次
    window.removeEventListener('mousemove', askNameOnce);
    window.removeEventListener('touchstart', askNameOnce);
}

// 監聽使用者的第一次滑鼠移動或手機觸控
window.addEventListener('mousemove', askNameOnce);
window.addEventListener('touchstart', askNameOnce);


function changeColor(){
    const highlight = document.querySelector('.highlight');
    if (highlight.style.color === 'red'){
        highlight.style.color = '#38bdf8';
    } else {
        highlight.style.color = 'red';
    }
}

/* ==================== 待辦事項核心功能 (日曆與通知支援) ==================== */

// 主動請求瀏覽器系統通知權限
if (window.Notification && Notification.permission !== "granted" && Notification.permission !== "denied") {
    Notification.requestPermission();
}

// 彈出系統桌面通知
function notifyUser(task, time) {
    if (window.Notification && Notification.permission === "granted") {
        new Notification("⏰ 待辦事項提醒", { 
            body: `記得做：${task}\n時間：${time}`,
            icon: "https://cdn-icons-png.flaticon.com/512/1792/1792931.png"
        });
    }
}

// 計算倒數時間
function scheduleReminder(task, time) {
    const now = new Date(); 
    const reminderTime = new Date(time);
    const delay = reminderTime - now;

    if (delay > 0) {
        setTimeout(() => notifyUser(task, time), delay);
    }
}

// 新增事項主功能
function addTodo(customText = '', customTime = '') {
    const input = document.getElementById('todo-input');
    const timeInput = document.getElementById('todo-time');
    
    const newTodoText = customText ? customText.trim() : input.value.trim(); 
    // 讀取點擊日曆後選擇的時間值
    const reminderTime = customTime ? customTime : timeInput.value;

    if (newTodoText !== '') {
        const li = document.createElement('li');
        li.className = 'todo-item'; 

        const textSpan = document.createElement('span');
        textSpan.textContent = newTodoText; 

        const timeSpan = document.createElement('span');
        // 將選取的 ISO 時間格式轉換為本地易讀的時間文字
        timeSpan.textContent = reminderTime ? `🔔 ${new Date(reminderTime).toLocaleString()}` : '未設定提醒';

        // 單擊事件：切換完成/未完成狀態
        li.onclick = function() {
            this.classList.toggle('completed');
        };

        // 雙擊事件：刪除該項目
        li.ondblclick = function() {
            this.remove();
        };

        li.appendChild(textSpan);
        li.appendChild(timeSpan);
        document.getElementById('todo-list').appendChild(li);

        if (reminderTime) {
            scheduleReminder(newTodoText, reminderTime);
        }

        // 清空輸入欄位
        if (!customText) {
            input.value = '';
            timeInput.value = '';
        }
    }
}

/* ==================== AI 聊天指令連動 ==================== */

const SendBtn = document.getElementById('send-btn');
const userInput = document.getElementById('user-input');
const aiResponse = document.getElementById('ai-response');

if (SendBtn) {
    SendBtn.addEventListener('click', function(){
        const userMessage = userInput.value.trim();

        if (userMessage === "") {
            alert('請先輸入指令唷！');
            return;
        }

        setTimeout(function() {
            // 判斷 AI 指令：建立待辦事項
            if (userMessage.startsWith("新增")) {
                const taskContent = userMessage.replace("新增", "").trim();
                if (taskContent === "") {
                    aiResponse.innerText = "AI 助理：請告訴我你想新增什麼事項，例如「新增 買牛奶」。";
                } else {
                    addTodo(taskContent, '');
                    aiResponse.innerText = `AI 助理：已幫您成功建立待辦事項「${taskContent}」囉！`;
                }
            }
            // 判斷指令一：淺色白天模式
            else if (userMessage.includes("淺色") || userMessage.includes("白天")) {
                document.body.className = "theme-light";
                aiResponse.innerText = "AI 助理：您好呀！已切換到【白天淺色模式】。";
            }
            // 判斷指令二：駭客任務模式
            else if (userMessage.includes("綠色") || userMessage.includes("駭客") || userMessage.includes("矩陣")) {
                document.body.className = "theme-matrix"; 
                aiResponse.innerText = "AI 助理：已啟動【駭客矩陣模式】！";
            }
            // 判斷指令三：預設深色模式
            else if (userMessage.includes("深色") || userMessage.includes("晚上") || userMessage.includes("預設")) {
                document.body.className = ""; 
                aiResponse.innerText = "AI 助理：已為您恢復至【預設深色模式】。";
            }
            else {
                aiResponse.innerText = "AI 助理：我收到你的訊息「" + userMessage + "」了！試試看輸入「新增 讀書」來連動待辦事項吧！";
            }
        }, 300);

        userInput.value = "";
    });
}