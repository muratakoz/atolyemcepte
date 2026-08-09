#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================
user_problem_statement: "Web app'i kurulabilir uygulama (PWA) haline getir; footer'a gizlilik/kullanım şartları linkleri ekle (Play Store için erişilebilir gizlilik politikası)."

frontend:
  - task: "Footer legal links (Privacy Policy + Terms)"
    implemented: true
    working: true
    file: "frontend/src/pages/CNCDashboard.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Footer'a data-testid='footer-privacy-link' (/privacy.html) ve data-testid='footer-terms-link' (/terms.html) linkleri eklendi. i18n anahtarları footer.privacy/footer.terms 4 dilde (TR/EN/DE/RU). Kullanıcı 'iletişim/gizlilik linki gözükmüyor' dedi; bu linkler eksikti, eklendi."
        - working: true
          agent: "testing"
          comment: "✅ ALL TESTS PASSED. Footer links görünür ve çalışıyor. TR: 'Gizlilik Politikası' ve 'Kullanım Şartları' linkleri mevcut, doğru href'ler (/privacy.html, /terms.html). Privacy sayfası HTTP 200 ile yükleniyor, başlık 'Gizlilik Politikası' içeriyor, sayfa içinde 'Murat Aköz' ve 'Sevde Nur Korkmaz' isimleri mevcut. Terms sayfası HTTP 200 ile yükleniyor. Dil değiştirme (EN) çalışıyor: 'Privacy Policy' ve 'Terms of Use' olarak değişiyor. Regresyon testi: Ana hesap makinesi çalışıyor, fiyat gösterimi aktif (6.901,34 ₺), JavaScript console hatası yok."
  - task: "PWA Install Prompt"
    implemented: true
    working: "NA"
    file: "frontend/src/components/cnc/InstallPrompt.jsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
        - working: "NA"
          agent: "main"
          comment: "beforeinstallprompt yakalama + iOS talimat + standalone gizleme. data-testid='install-prompt','install-button'."

metadata:
  created_by: "main_agent"
  version: "2.7"
  test_sequence: 2
  run_ui: true

test_plan:
  current_focus:
    - "PWA Install Prompt"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
    - agent: "main"
      message: "Footer'daki Gizlilik Politikası (/privacy.html) ve Kullanım Şartları (/terms.html) linklerini test et. Linkler görünür olmalı, tıklandığında ilgili statik sayfayı açmalı (sayfa 200 dönmeli, başlıkta 'Gizlilik Politikası' / 'Kullanım Şartları' geçmeli). Ayrıca /privacy.html sayfasında 'Murat Aköz' ve 'Sevde Nur Korkmaz' metinleri görünmeli. Dil değiştirilince (EN/DE/RU) link metinleri de çevrilmeli. Ana uygulama regresyonsuz çalışmalı (hesaplama sonucu görünür)."
    - agent: "testing"
      message: "✅ Footer legal links testi TAMAMLANDI - TÜM TESTLER BAŞARILI. Detaylar: (1) Footer linkleri görünür, doğru data-testid ve href değerleri mevcut. (2) Privacy sayfası yükleniyor, 'Murat Aköz' ve 'Sevde Nur Korkmaz' isimleri sayfa içinde bulunuyor. (3) Terms sayfası yükleniyor. (4) Dil değiştirme (TR→EN) çalışıyor, link metinleri doğru çevriliyor. (5) Ana hesap makinesi çalışıyor, console hatası yok. Kullanıcının bildirdiği 'gizlilik/iletişim linki gözükmüyor' sorunu çözülmüş. Bu task için başka test gerekmez."
