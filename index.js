<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>خريطة الشبكة - فريق الصيانة | شبكة المستقبل</title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-dark: #0b1320;
      --panel-bg: #111c2e;
      --panel-border: #1e314d;
      --primary: #0ea5e9;
      --primary-hover: #0284c7;
      --accent: #f97316;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --offline: #64748b;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
    }

    * { box-sizing: border-box; font-family: 'Cairo', sans-serif; }
    body, html { margin: 0; padding: 0; height: 100%; width: 100%; background: var(--bg-dark); color: var(--text-main); overflow: hidden; }

    /* Top Bar */
    .topbar {
      height: 58px;
      background: var(--panel-bg);
      border-bottom: 1px solid var(--panel-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 14px;
      z-index: 1000;
      position: relative;
      gap: 8px;
    }
    .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .brand-icon {
      width: 36px; height: 36px; border-radius: 10px;
      background: linear-gradient(135deg, var(--primary), #0369a1);
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 16px; color: #fff; flex-shrink: 0;
      box-shadow: 0 2px 10px rgba(14,165,233,0.35);
    }
    .brand-text h1 { margin: 0; font-size: 15px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .brand-text span { font-size: 11px; color: var(--text-muted); display: block; margin-top: -3px; }

    .top-actions { display: flex; align-items: center; gap: 6px; flex-wrap: nowrap; }
    .btn {
      background: #1a2942; color: var(--text-main); border: 1px solid var(--panel-border);
      padding: 6px 11px; border-radius: 8px; font-size: 12px; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      transition: 0.15s; white-space: nowrap;
    }
    .btn:hover { background: #243859; }
    .btn-primary { background: var(--primary); border-color: var(--primary); color: #fff; }
    .btn-primary:hover { background: var(--primary-hover); }
    .btn-accent { background: var(--accent); border-color: var(--accent); color: #fff; }
    .btn-danger { background: rgba(239,68,68,0.18); border-color: var(--danger); color: #fca5a5; }
    .btn-success { background: rgba(16,185,129,0.18); border-color: var(--success); color: #6ee7b7; }
    .btn-sm { padding: 4px 8px; font-size: 11px; }

    /* Fault Banner */
    .fault-banner {
      display: none;
      background: linear-gradient(90deg, #991b1b, #dc2626, #991b1b);
      color: #fff;
      padding: 7px 14px;
      font-size: 12px;
      font-weight: 700;
      align-items: center;
      justify-content: space-between;
      z-index: 999;
      position: relative;
      border-bottom: 1px solid #f87171;
    }
    .fault-banner.active { display: flex; }

    /* Active Sector Filter Banner */
    .sector-filter-bar {
      position: absolute;
      top: 56px;
      left: 14px;
      z-index: 800;
      display: none;
      align-items: center;
      gap: 8px;
      background: rgba(17, 28, 46, 0.95);
      border: 1px solid var(--accent);
      padding: 7px 12px;
      border-radius: 10px;
      font-size: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.5);
      backdrop-filter: blur(6px);
    }
    .sector-filter-bar.active { display: flex; }

    /* Main Layout */
    .workspace {
      display: flex;
      height: calc(100% - 58px);
      width: 100%;
      position: relative;
    }
    .workspace.has-banner { height: calc(100% - 94px); }

    /* Sidebar */
    .sidebar {
      width: 340px;
      max-width: 88vw;
      background: var(--panel-bg);
      border-left: 1px solid var(--panel-border);
      display: flex;
      flex-direction: column;
      z-index: 900;
      transition: transform 0.25s ease;
    }
    .sidebar-tabs {
      display: flex;
      border-bottom: 1px solid var(--panel-border);
      background: #0d1626;
    }
    .tab-btn {
      flex: 1; padding: 10px 6px; background: none; border: none; color: var(--text-muted);
      font-size: 12px; font-weight: 700; cursor: pointer; border-bottom: 2px solid transparent;
    }
    .tab-btn.active { color: var(--primary); border-bottom-color: var(--primary); background: rgba(14,165,233,0.08); }

    .sidebar-search { padding: 10px; border-bottom: 1px solid var(--panel-border); }
    .input {
      width: 100%; background: #0b1320; border: 1px solid var(--panel-border);
      color: var(--text-main); padding: 8px 10px; border-radius: 8px; font-size: 12px;
      outline: none;
    }
    .input:focus { border-color: var(--primary); }

    .sidebar-content { flex: 1; overflow-y: auto; padding: 10px; }

    .card {
      background: #0e1829; border: 1px solid var(--panel-border); border-radius: 10px;
      padding: 10px; margin-bottom: 8px; cursor: pointer; transition: 0.15s;
    }
    .card:hover { border-color: var(--primary); }
    .card.selected { border-color: var(--accent); background: #152238; }
    .card-header { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px; }
    .card-title { font-weight: 700; font-size: 13px; display: flex; align-items: center; gap: 6px; }
    .badge {
      padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 700;
    }
    .badge-ok { background: rgba(16,185,129,0.18); color: #34d399; }
    .badge-fault { background: rgba(239,68,68,0.25); color: #fca5a5; }
    .badge-warn { background: rgba(245,158,11,0.2); color: #fcd34d; }
    .badge-offline { background: rgba(100,116,139,0.25); color: #cbd5e1; }
    .card-meta { font-size: 11px; color: var(--text-muted); display: flex; flex-wrap: wrap; gap: 8px; }

    /* Map Container */
    #map { flex: 1; height: 100%; width: 100%; z-index: 1; background: #09101c; }

    /* Floating Map Controls */
    .map-fab-group {
      position: absolute; bottom: 22px; left: 14px; z-index: 800;
      display: flex; flex-direction: column; gap: 8px;
    }
    .fab-btn {
      background: var(--panel-bg); color: var(--text-main); border: 1px solid var(--panel-border);
      padding: 9px 12px; border-radius: 10px; font-size: 12px; font-weight: 700;
      cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.45);
      display: flex; align-items: center; gap: 6px;
    }
    .fab-btn.active { background: var(--primary); border-color: var(--primary); color: #fff; }

    .quick-jump {
      position: absolute; top: 12px; left: 14px; z-index: 800;
      display: flex; gap: 6px; align-items: center;
      background: rgba(17,28,46,0.92); padding: 6px 10px; border-radius: 10px;
      border: 1px solid var(--panel-border); backdrop-filter: blur(6px);
    }

    /* Modals */
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(4,9,18,0.78); backdrop-filter: blur(3px);
      display: none; align-items: center; justify-content: center; z-index: 2000; padding: 14px;
    }
    #pinModal {
      background: #070d17;
      backdrop-filter: blur(14px);
      z-index: 9999;
    }
    .modal-backdrop.open { display: flex; }
    .modal {
      background: var(--panel-bg); border: 1px solid var(--panel-border); border-radius: 14px;
      width: 100%; max-width: 540px; max-height: 90vh; overflow-y: auto; padding: 16px;
      box-shadow: 0 18px 45px rgba(0,0,0,0.6);
    }
    .modal-header {
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 1px solid var(--panel-border); padding-bottom: 10px; margin-bottom: 12px;
    }
    .modal-header h3 { margin: 0; font-size: 15px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .form-group { margin-bottom: 10px; }
    .form-group.full { grid-column: 1 / -1; }
    .form-group label { display: block; font-size: 11px; color: var(--text-muted); margin-bottom: 4px; font-weight: 700; }

    .code-box {
      background: #070d17; border: 1px solid #1e293b; border-radius: 8px;
      padding: 10px; font-family: monospace; font-size: 11px; color: #38bdf8;
      direction: ltr; text-align: left; white-space: pre-wrap; word-break: break-all;
      margin-top: 4px;
    }

    /* Custom Markers */
    .marker-pin {
      width: 28px; height: 28px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 800; font-size: 12px;
      border: 2px solid #fff; box-shadow: 0 3px 10px rgba(0,0,0,0.5);
      position: relative;
    }
    .marker-fault {
      background: var(--danger) !important;
      animation: pulseFault 1.2s infinite;
    }
    .marker-out-of-sector::after {
      content: "!";
      position: absolute;
      top: -6px;
      right: -6px;
      width: 15px;
      height: 15px;
      border-radius: 50%;
      background: var(--warning);
      color: #000;
      font-size: 10px;
      font-weight: 900;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1.5px solid #fff;
    }
    @keyframes pulseFault {
      0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.85); }
      70% { box-shadow: 0 0 0 16px rgba(239, 68, 68, 0); }
      100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
    }

    /* Leaflet Popup Dark Theme */
    .leaflet-popup-content-wrapper, .leaflet-popup-tip {
      background: var(--panel-bg); color: var(--text-main); border: 1px solid var(--panel-border);
    }
    .leaflet-popup-content { margin: 10px 12px; font-size: 12px; min-width: 225px; }

    /* Responsive */
    .mobile-toggle { display: none; }
    @media (max-width: 820px) {
      .mobile-toggle { display: inline-flex; }
      .sidebar {
        position: absolute; top: 0; right: 0; bottom: 0;
        transform: translateX(100%);
      }
      .sidebar.open { transform: translateX(0); }
      .brand-text span { display: none; }
      .hide-sm { display: none; }
      .topbar { padding: 0 8px; gap: 5px; }
      .brand { gap: 6px; }
      .brand-icon { width: 30px; height: 30px; font-size: 14px; }
      .brand-text h1 { font-size: 13px; }
      .top-actions { gap: 4px; overflow-x: auto; max-width: 68vw; padding-bottom: 2px; }
      .topbar .btn { padding: 5px 8px; font-size: 11px; }
      .form-grid { grid-template-columns: 1fr; }
      .sector-filter-bar { max-width: calc(100vw - 28px); flex-wrap: wrap; }
    }
  </style>
</head>
<body>

  <!-- Top Bar -->
  <header class="topbar">
    <div class="brand">
      <button class="btn mobile-toggle" onclick="toggleSidebar()">☰</button>
      <div class="brand-icon">م</div>
      <div class="brand-text">
        <h1>شبكة المستقبل</h1>
        <span>خريطة إدارة الشبكة وفريق الصيانة</span>
      </div>
    </div>

    <div class="top-actions">
      <span id="syncStatusBadge" class="badge badge-offline" title="حالة المزامنة السحابية">وضع محلي</span>
      <span id="clientsCounterBadge" class="badge badge-ok" title="عدد المشتركين المسجلين على الخريطة" onclick="switchTab('clients'); toggleSidebar(true);" style="cursor:pointer;">مشتركين: 0</span>
      <span id="faultCounterBadge" class="badge badge-ok">أعطال: 0</span>
      <button class="btn btn-primary" onclick="startAddMode()">+ إضافة نقطة</button>
      <button class="btn" onclick="startLinkMode()">🔗 وصلة ربط</button>
      <button class="btn" onclick="openModal('mikrotikModal')">⚡ MikroTik</button>
      <button class="btn" onclick="openModal('firebaseModal')">☁️ <span class="hide-sm">الربط اللحظي</span></button>
      <button class="btn" onclick="lockSiteNow()" title="قفل الموقع">🔒</button>
    </div>
  </header>

  <!-- Fault Banner -->
  <div id="faultBanner" class="fault-banner">
    <span id="faultBannerText">⚠️ تنبيه: يوجد عطل نشط في الشبكة!</span>
    <button class="btn btn-sm" style="background:#fff;color:#991b1b;border:none;" onclick="focusFirstFault()">الانتقال للعطل</button>
  </div>

  <!-- Main Workspace -->
  <div id="workspace" class="workspace">
    <!-- Sidebar -->
    <aside id="sidebar" class="sidebar">
      <div class="sidebar-tabs">
        <button class="tab-btn active" data-tab="towers" onclick="switchTab('towers')">الأبراج والمرسلات</button>
        <button class="tab-btn" data-tab="clients" onclick="switchTab('clients')">المشتركين</button>
        <button class="tab-btn" data-tab="faults" onclick="switchTab('faults')">الأعطال</button>
        <button class="tab-btn" data-tab="links" onclick="switchTab('links')">الوصلات</button>
      </div>

      <div class="sidebar-search">
        <input type="text" id="searchInput" class="input" placeholder="بحث بالاسم، IP، أو مستخدم PPPoE..." oninput="renderAll()" />
      </div>

      <div id="sidebarContent" class="sidebar-content"></div>
    </aside>

    <!-- Map -->
    <div style="position:relative; flex:1; height:100%;">
      <div class="quick-jump">
        <select id="regionSelect" class="input" style="padding:5px 8px; width:auto;" onchange="jumpToRegion(this.value)">
          <option value="">انتقال سريع للمنطقة...</option>
          <option value="33.5722,36.4027,14">دوما</option>
          <option value="33.5960,36.4560,15">تل كردي</option>
          <option value="33.6120,36.4750,15">تل صوان</option>
          <option value="33.6350,36.4620,14">مفرق حفير</option>
          <option value="33.5850,36.4850,15">حوش الخياط</option>
          <option value="33.5750,36.4720,15">حوش الفارة</option>
          <option value="33.5950,36.4250,15">مزارع الريحان</option>
          <option value="33.6050,36.4400,15">كوم الحجر</option>
        </select>
        <button class="btn btn-sm" onclick="locateUser()" title="موقعي الحالي">📍 موقعي</button>
      </div>

      <!-- Active Sector Indicator Bar -->
      <div id="sectorFilterBar" class="sector-filter-bar">
        <span id="sectorFilterText">📡 المرسل المحدد: ...</span>
        <button id="editSelectedSectorBtn" class="btn btn-sm" onclick="editSelectedSector()">✏️ تعديل المرسل</button>
        <button id="isolateSectorBtn" class="btn btn-sm btn-accent" onclick="toggleIsolateSectorClients()">عزل زبائن هذا المرسل فقط</button>
        <button class="btn btn-sm" onclick="clearSelectedSector()" title="إلغاء تحديد المرسل">✕</button>
      </div>

      <div id="map"></div>

      <!-- Map Floating Controls -->
      <div class="map-fab-group">
        <button id="toggleSatelliteBtn" class="fab-btn" onclick="toggleMapLayer()">🛰️ قمر صناعي</button>
        <button id="toggleClientsBtn" class="fab-btn active" onclick="toggleShowClients()">👥 إخفاء جميع المستقبلات</button>
        <button class="fab-btn" onclick="clearSelectedSector()">🧭 إخفاء مثلث المرسل</button>
      </div>
    </div>
  </div>

  <!-- Add / Edit Node Modal -->
  <div id="nodeModal" class="modal-backdrop">
    <div class="modal">
      <div class="modal-header">
        <h3 id="nodeModalTitle">إضافة نقطة جديدة</h3>
        <button class="btn btn-sm" onclick="closeModal('nodeModal')">✕</button>
      </div>
      <form id="nodeForm" onsubmit="saveNode(event)">
        <input type="hidden" id="nodeId" />
        <div class="form-grid">
          <div class="form-group">
            <label>نوع النقطة</label>
            <select id="nodeType" class="input" onchange="toggleNodeTypeFields()">
              <option value="tower">برج رئيسي / نقطة توزيع</option>
              <option value="switch">علبة توزيع / Switch</option>
              <option value="sector">مرسل (Sector / LiteBeam / PowerBeam)</option>
              <option value="client">مستقبل زبون / مشترك (PPPoE)</option>
            </select>
          </div>
          <div class="form-group">
            <label>الحالة التشغيلية</label>
            <select id="nodeStatus" class="input">
              <option value="ok">يعمل بشكل طبيعي (Online)</option>
              <option value="fault">عطل / صيانة عاجلة (Fault)</option>
              <option value="warn">إشارة ضعيفة / تنبيه</option>
              <option value="offline">غير متصل (Offline)</option>
            </select>
          </div>

          <div class="form-group full">
            <label>الاسم / الوصف</label>
            <input type="text" id="nodeName" class="input" required placeholder="مثال: مرسل حارة كذا أو اسم المشترك" />
          </div>

          <div class="form-group">
            <label>خط العرض (Latitude)</label>
            <input type="number" step="any" id="nodeLat" class="input" required />
          </div>
          <div class="form-group">
            <label>خط الطول (Longitude)</label>
            <input type="number" step="any" id="nodeLng" class="input" required />
          </div>

          <div class="form-group">
            <label>عنوان IP الإدارة</label>
            <input type="text" id="nodeIp" class="input" placeholder="10.10.0.1" />
          </div>

          <!-- Tower / Switch Hardware Type -->
          <div class="form-group tower-field" style="display:none;">
            <label id="towerDeviceLabel">ملاحظة / تجهيزات البرج أو العلبة</label>
            <input type="text" id="towerDevice" class="input" placeholder="سارية، راوتر، سويتش (8/16 بورت)، بطاريات..." />
          </div>

          <!-- Transmitter / Sector Specific Fields -->
          <div class="form-group sector-field" style="display:none;">
            <label>نوع الجهاز المرسل (تعبئة تلقائية للفتحة)</label>
            <select id="sectorModel" class="input" onchange="applyTransmitterPreset()">
              <option value="sector_90">سيكتور 90° (Sector 5AC 90°)</option>
              <option value="sector_120">سيكتور 120° (Sector 5AC 120°)</option>
              <option value="litebeam_5ac">لايت بيم 5AC مرسل (LiteBeam 5AC AP)</option>
              <option value="powerbeam_5ac">بور بيم 5AC مرسل (PowerBeam 5AC AP)</option>
              <option value="custom">مخصص يدوياً</option>
            </select>
          </div>
          <div class="form-group sector-field" style="display:none;">
            <label>قياس فتحة المرسل (Beamwidth °)</label>
            <input type="number" id="sectorBeamwidth" class="input" value="90" min="5" max="360" />
          </div>
          <div class="form-group sector-field" style="display:none;">
            <label>زاوية الاتجاه (Azimuth 0-360°)</label>
            <input type="number" id="sectorAzimuth" class="input" value="0" min="0" max="360" />
          </div>
          <div class="form-group sector-field" style="display:none;">
            <label>مدى التغطية (كم)</label>
            <input type="number" step="0.1" id="sectorRadius" class="input" value="2.5" min="0.1" max="30" />
          </div>
          <div class="form-group sector-field" style="display:none;">
            <label>لون قطاع التغطية</label>
            <input type="color" id="sectorColor" class="input" value="#0ea5e9" style="height:36px;padding:2px;" />
          </div>
          <div class="form-group tower-field" style="display:none;">
            <label>تغذية العلبة / البرج من (اختياري)</label>
            <select id="hwParentId" class="input">
              <option value="">-- نقطة رئيسية / سيرفر --</option>
            </select>
          </div>

          <!-- Client Specific Fields (AC Family Only + Source Chain) -->
          <div class="form-group client-field" style="display:none;">
            <label>نوع مستقبل الزبون (نظام AC)</label>
            <select id="clientDevice" class="input">
              <option value="Loco 5AC">لوغو 5AC (NanoStation / Loco 5AC)</option>
              <option value="LiteBeam 5AC">لايت بيم 5AC (LiteBeam 5AC)</option>
              <option value="PowerBeam 5AC">بور بيم 5AC (PowerBeam 5AC)</option>
            </select>
          </div>
          <div class="form-group client-field" style="display:none;">
            <label>مصدر التغذية للزبون (من وين جاب نت؟)</label>
            <select id="clientSourceKind" class="input" onchange="populateClientSourceOptions()">
              <option value="sector">عبر مستقبل/قطعة من مرسل (Sector / AP)</option>
              <option value="switch">عبر علبة توزيع / Switch</option>
              <option value="client">عبر مستقبل زبون آخر (مشاركة / سويتش)</option>
              <option value="tower">مباشرة من برج / سيرفر رئيسي</option>
            </select>
          </div>
          <div class="form-group client-field" style="display:none;">
            <label id="clientSourceNodeLabel">الجهة المغذية للزبون</label>
            <div style="display:flex;gap:6px;align-items:center;">
              <select id="clientSourceNodeId" class="input" onchange="handleClientSourceChange()">
                <option value="">-- اختر الجهة المغذية --</option>
              </select>
              <button type="button" class="btn btn-sm btn-accent" onclick="toggleQuickFeederBox()" title="إنشاء جهة مغذية جديدة تلقائياً">+ سريع</button>
            </div>
          </div>
          <div id="quickFeederBox" class="form-group client-field full" style="display:none;background:#09101c;border:1px dashed #38bdf8;border-radius:10px;padding:10px;">
            <div style="font-size:11px;font-weight:800;color:#38bdf8;margin-bottom:8px;">⚡ إنشاء تلقائي للجهة المغذية وربطها بالزبون عند الحفظ:</div>
            <div class="form-grid" style="margin-bottom:0;">
              <div class="form-group" style="margin-bottom:6px;">
                <label>اسم المرسل / العلبة / البرج الجديد</label>
                <input type="text" id="quickFeederName" class="input" placeholder="مثال: سيكتور شمال أو علبة حارة 2" />
              </div>
              <div class="form-group" style="margin-bottom:6px;">
                <label>نوع العنصر المنشأ تلقائياً</label>
                <select id="quickFeederType" class="input" onchange="syncQuickFeederType()">
                  <option value="sector">مرسل (Sector / AP)</option>
                  <option value="switch">علبة توزيع / Switch</option>
                  <option value="tower">برج / نقطة رئيسية</option>
                </select>
              </div>
              <div class="form-group quick-sector-only" style="margin-bottom:6px;">
                <label>زاوية الاتجاه (Azimuth °)</label>
                <input type="number" id="quickFeederAzimuth" class="input" value="0" min="0" max="360" />
              </div>
              <div class="form-group quick-sector-only" style="margin-bottom:6px;">
                <label>الفتحة والمدى (كم)</label>
                <div style="display:flex;gap:6px;">
                  <input type="number" id="quickFeederBeam" class="input" value="90" min="5" max="360" title="الفتحة" />
                  <input type="number" step="0.1" id="quickFeederRadius" class="input" value="2.5" min="0.1" max="30" title="المدى كم" />
                </div>
              </div>
              <div class="form-group full" style="margin-bottom:0;">
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;color:#cbd5e1;">
                  <input type="checkbox" id="quickFeederOffsetCoords" checked />
                  وضع المرسل/العلبة تلقائياً في موقع قريب من الزبون (ويمكن سحبه لاحقاً)
                </label>
              </div>
            </div>
          </div>
          <div class="form-group client-field" style="display:none;">
            <label>المرسل الأساسي المتبوع (للفتحة والمدى)</label>
            <select id="clientSectorId" class="input">
              <option value="">-- اختياري / تلقائي --</option>
            </select>
          </div>
          <div class="form-group client-field" style="display:none;">
            <label>اسم مستخدم PPPoE (مطابق للمايكروتيك)</label>
            <input type="text" id="clientPppoe" class="input" placeholder="user123" />
          </div>
          <div class="form-group client-field" style="display:none;">
            <label>رقم هاتف الزبون</label>
            <input type="text" id="clientPhone" class="input" placeholder="09xxxxxxxx" />
          </div>
          <div class="form-group client-field full" style="display:none;">
            <label>أسماء / حسابات المشتركين الموجودين على السويتش (كل سطر أو بفاصلة)</label>
            <textarea id="clientSwitchUsers" class="input" rows="2" placeholder="مثال: أحمد (user1@sam.net)، سامر (user2@sam.net)، خالد (user3@sam.net)"></textarea>
          </div>

          <div class="form-group full">
            <label>ملاحظات فنية للصيانة</label>
            <textarea id="nodeNotes" class="input" rows="2" placeholder="ارتفاع البرج، ملاحظات التوجيه أو العطل..."></textarea>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; gap:8px; margin-top:10px;">
          <button type="button" id="deleteNodeBtn" class="btn btn-danger" style="display:none;" onclick="deleteCurrentNode()">🗑️ حذف</button>
          <div style="display:flex; gap:8px; margin-right:auto;">
            <button type="button" class="btn" onclick="closeModal('nodeModal')">إلغاء</button>
            <button type="submit" class="btn btn-primary">💾 حفظ البيانات</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- MikroTik Integration Modal -->
  <div id="mikrotikModal" class="modal-backdrop">
    <div class="modal">
      <div class="modal-header">
        <h3>⚡ الربط التلقائي مع MikroTik</h3>
        <button class="btn btn-sm" onclick="closeModal('mikrotikModal')">✕</button>
      </div>

      <div style="display:flex; gap:6px; margin-bottom:12px;">
        <button class="btn btn-primary btn-sm" id="mtTabNetwatch" onclick="switchMtTab('netwatch')">Netwatch (للأبراج والمرسلات)</button>
        <button class="btn btn-sm" id="mtTabPppoe" onclick="switchMtTab('pppoe')">PPPoE Profile (للمشتركين)</button>
      </div>

      <div id="mtNetwatchSection">
        <div class="form-group">
          <label>اختر البرج أو المرسل لتوليد كود المراقبة:</label>
          <select id="mtNodeSelect" class="input" onchange="updateMikrotikScripts()"></select>
        </div>
        <p style="font-size:11px; color:var(--text-muted); margin:6px 0;">
          في Winbox افتح <b>Tools &gt; Netwatch</b>، أضف IP الجهاز، والصق الكودين التاليين:
        </p>
        <label style="font-size:11px; color:#fca5a5;">كود الانقطاع (On Down):</label>
        <div id="mtDownCode" class="code-box"></div>
        <button class="btn btn-sm" style="margin-top:4px;" onclick="copyText('mtDownCode')">📋 نسخ Down</button>

        <label style="font-size:11px; color:#6ee7b7; display:block; margin-top:10px;">كود العودة للعمل (On Up):</label>
        <div id="mtUpCode" class="code-box"></div>
        <button class="btn btn-sm" style="margin-top:4px;" onclick="copyText('mtUpCode')">📋 نسخ Up</button>
      </div>

      <div id="mtPppoeSection" style="display:none;">
        <p style="font-size:11px; color:var(--text-muted); margin:6px 0;">
          في Winbox افتح <b>PPP &gt; Profiles &gt; [البروفايل] &gt; Scripts</b> والصق الكودين مرة واحدة فقط لجميع المشتركين:
        </p>
        <label style="font-size:11px; color:#6ee7b7;">عند اتصال المشترك (On Up):</label>
        <div id="mtPppoeUpCode" class="code-box"></div>
        <button class="btn btn-sm" style="margin-top:4px;" onclick="copyText('mtPppoeUpCode')">📋 نسخ On Up</button>

        <label style="font-size:11px; color:#cbd5e1; display:block; margin-top:10px;">عند فصل المشترك (On Down):</label>
        <div id="mtPppoeDownCode" class="code-box"></div>
        <button class="btn btn-sm" style="margin-top:4px;" onclick="copyText('mtPppoeDownCode')">📋 نسخ On Down</button>
      </div>
    </div>
  </div>

  <!-- Firebase & Backup Modal -->
  <div id="firebaseModal" class="modal-backdrop">
    <div class="modal">
      <div class="modal-header">
        <h3>☁️ المزامنة اللحظية والنسخ الاحتياطي</h3>
        <button class="btn btn-sm" onclick="closeModal('firebaseModal')">✕</button>
      </div>

      <p style="font-size:12px; color:var(--text-muted); margin-top:0;">
        أدخل رابط <b>Firebase Realtime Database</b> لتحديث الخريطة لحظياً بينك وبين فريق الصيانة ومن سيرفر MikroTik:
      </p>

      <div class="form-group">
        <label>رابط قاعدة البيانات (Database URL)</label>
        <input type="text" id="fbUrlInput" class="input" dir="ltr" placeholder="https://your-project-default-rtdb.firebaseio.com" />
      </div>

      <div class="form-group">
        <label>كلمة السر العامة للدخول إلى الموقع (الافتراضية: 2026)</label>
        <input type="text" id="pinInput" class="input" placeholder="2026" />
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
        <button class="btn btn-primary" onclick="saveFirebaseConfig()">💾 حفظ وتفعيل المزامنة</button>
        <button class="btn btn-danger" onclick="disconnectFirebase()">إيقاف الربط السحابي</button>
      </div>

      <hr style="border-color:var(--panel-border); margin:12px 0;" />
      <label style="font-size:12px; font-weight:700; display:block; margin-bottom:6px;">نسخ احتياطي / نقل البيانات (JSON):</label>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn" onclick="exportData()">⬇️ تصدير ملف البيانات</button>
        <label class="btn" style="cursor:pointer;">
          ⬆️ استيراد ملف
          <input type="file" accept=".json" style="display:none;" onchange="importData(event)" />
        </label>
        <button class="btn btn-danger" onclick="clearAllData()">🗑️ تفريغ كافة البيانات</button>
      </div>
    </div>
  </div>

  <!-- PIN Lock Modal -->
  <div id="pinModal" class="modal-backdrop open">
    <div class="modal" style="max-width:360px; text-align:center;">
      <div class="brand-icon" style="margin:0 auto 10px;">م</div>
      <h3 style="margin:0 0 6px;">شبكة المستقبل</h3>
      <p style="font-size:12px; color:var(--text-muted); margin-bottom:12px;">أدخل كلمة السر العامة للدخول إلى الخريطة</p>
      <form onsubmit="event.preventDefault(); verifyPin();">
        <input type="password" id="pinCheckInput" class="input" style="text-align:center; font-size:16px; letter-spacing:3px;" placeholder="كلمة السر" autofocus />
        <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; margin-top:10px;">🔓 دخول</button>
      </form>
      <div id="pinErrorMsg" style="color:#fca5a5; font-size:11px; margin-top:8px; display:none;">كلمة السر غير صحيحة، حاول مرة أخرى.</div>
    </div>
  </div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <script>
    // Transmitter hardware presets (auto-fills beamwidth & suggested radius when selected)
    const TRANSMITTER_PRESETS = {
      sector_90:    { label: 'سيكتور 90° (Sector 5AC 90°)',      beamwidth: 90, radius: 2.5 },
      sector_120:   { label: 'سيكتور 120° (Sector 5AC 120°)',    beamwidth: 120, radius: 2.0 },
      litebeam_5ac: { label: 'لايت بيم 5AC مرسل (LiteBeam 5AC AP)', beamwidth: 25, radius: 3.0 },
      powerbeam_5ac:{ label: 'بور بيم 5AC مرسل (PowerBeam 5AC AP)',beamwidth: 15, radius: 4.5 },
      custom:       { label: 'مخصص يدوياً',                      beamwidth: 45, radius: 2.0 }
    };

    const STORAGE_KEY = 'future_network_clean_v1';
    const CONFIG_KEY = 'future_network_config_v1';

    let state = {
      nodes: {},
      links: {}
    };

    const DEFAULT_GLOBAL_PASS = '2026';

    let config = {
      firebaseUrl: '',
      pin: DEFAULT_GLOBAL_PASS
    };

    let currentTab = 'towers';
    let addMode = false;
    let linkMode = false;
    let linkStartNodeId = null;
    let isSatellite = false;
    let showAllClients = true;
    let isolateSelectedSector = true;
    let selectedSectorId = null;
    let pollTimer = null;
    let lastFaultCount = 0;

    const map = L.map('map', { zoomControl: false }).setView([33.5960, 36.4560], 14);
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const cartoStreetLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    });

    const googleStreetLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      subdomains: ['0', '1', '2', '3'],
      attribution: '&copy; Google'
    });

    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: '&copy; Esri'
    });

    let activeBaseLayer = cartoStreetLayer.addTo(map);
    let streetErrCount = 0;
    cartoStreetLayer.on('tileerror', () => {
      streetErrCount++;
      if (streetErrCount >= 5 && !isSatellite && map.hasLayer(cartoStreetLayer)) {
        map.removeLayer(cartoStreetLayer);
        activeBaseLayer = googleStreetLayer.addTo(map);
      }
    });

    const markersLayer = L.layerGroup().addTo(map);
    const linksLayer = L.layerGroup().addTo(map);
    const sectorsLayer = L.layerGroup().addTo(map);

    function init() {
      const savedConfig = localStorage.getItem(CONFIG_KEY);
      if (savedConfig) {
        try {
          const parsedCfg = JSON.parse(savedConfig);
          config = { ...config, ...parsedCfg };
          if (!config.pin) config.pin = DEFAULT_GLOBAL_PASS;
        } catch (e) {}
      }

      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          state.nodes = parsed.nodes || {};
          state.links = parsed.links || {};
        } catch (e) {}
      }

      document.getElementById('fbUrlInput').value = config.firebaseUrl || '';
      document.getElementById('pinInput').value = config.pin || DEFAULT_GLOBAL_PASS;

      if (sessionStorage.getItem('fn_unlocked') === '1') {
        closeModal('pinModal');
      } else {
        openModal('pinModal');
        setTimeout(() => document.getElementById('pinCheckInput')?.focus(), 100);
      }

      if (config.firebaseUrl) {
        startFirebaseSync();
      }

      updateToggleButtons();
      renderAll();
      setTimeout(() => map.invalidateSize(), 250);
    }
    window.addEventListener('resize', () => map.invalidateSize());

    function verifyPin() {
      const val = document.getElementById('pinCheckInput').value.trim();
      const activePass = (config.pin || DEFAULT_GLOBAL_PASS).trim();
      const errEl = document.getElementById('pinErrorMsg');
      if (val === activePass) {
        sessionStorage.setItem('fn_unlocked', '1');
        if (errEl) errEl.style.display = 'none';
        document.getElementById('pinCheckInput').value = '';
        closeModal('pinModal');
        setTimeout(() => map.invalidateSize(), 100);
      } else {
        if (errEl) errEl.style.display = 'block';
      }
    }

    function lockSiteNow() {
      sessionStorage.removeItem('fn_unlocked');
      openModal('pinModal');
      setTimeout(() => document.getElementById('pinCheckInput')?.focus(), 100);
    }

    function saveLocal() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function cleanFbUrl(url) {
      return (url || '').trim().replace(/\/+$/, '');
    }

    function saveFirebaseConfig() {
      config.firebaseUrl = cleanFbUrl(document.getElementById('fbUrlInput').value);
      config.pin = document.getElementById('pinInput').value.trim() || DEFAULT_GLOBAL_PASS;
      document.getElementById('pinInput').value = config.pin;
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));

      if (config.firebaseUrl) {
        pushFullStateToFirebase();
        startFirebaseSync();
        alert('تم حفظ الإعدادات وتفعيل المزامنة اللحظية');
      } else {
        stopFirebaseSync();
      }
      closeModal('firebaseModal');
    }

    function disconnectFirebase() {
      config.firebaseUrl = '';
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
      stopFirebaseSync();
      alert('تم إيقاف الربط السحابي والعودة للوضع المحلي');
    }

    function startFirebaseSync() {
      stopFirebaseSync();
      const badge = document.getElementById('syncStatusBadge');
      badge.className = 'badge badge-ok';
      badge.textContent = 'متصل لحظياً';
      pullFromFirebase();
      pollTimer = setInterval(pullFromFirebase, 4000);
    }

    function stopFirebaseSync() {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
      const badge = document.getElementById('syncStatusBadge');
      badge.className = 'badge badge-offline';
      badge.textContent = 'وضع محلي';
    }

    async function pushFullStateToFirebase() {
      if (!config.firebaseUrl) return;
      try {
        await fetch(`${config.firebaseUrl}/future_network_map.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state)
        });
      } catch (e) { console.error('Firebase push error:', e); }
    }

    async function pushNodeToFirebase(node) {
      if (!config.firebaseUrl) return;
      try {
        await fetch(`${config.firebaseUrl}/future_network_map/nodes/${node.id}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(node)
        });
      } catch (e) { console.error('Firebase node push error:', e); }
    }

    async function deleteNodeFromFirebase(id) {
      if (!config.firebaseUrl) return;
      try {
        await fetch(`${config.firebaseUrl}/future_network_map/nodes/${id}.json`, { method: 'DELETE' });
      } catch (e) {}
    }

    async function pushLinkToFirebase(link) {
      if (!config.firebaseUrl) return;
      try {
        await fetch(`${config.firebaseUrl}/future_network_map/links/${link.id}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(link)
        });
      } catch (e) {}
    }

    async function deleteLinkFromFirebase(id) {
      if (!config.firebaseUrl) return;
      try {
        await fetch(`${config.firebaseUrl}/future_network_map/links/${id}.json`, { method: 'DELETE' });
      } catch (e) {}
    }

    async function pullFromFirebase() {
      if (!config.firebaseUrl) return;
      try {
        const res = await fetch(`${config.firebaseUrl}/future_network_map.json`);
        if (!res.ok) return;
        const data = await res.json();
        if (data && typeof data === 'object') {
          const remoteNodes = data.nodes || {};
          const remoteLinks = data.links || {};

          if (data.pppoe_status && typeof data.pppoe_status === 'object') {
            Object.values(remoteNodes).forEach(n => {
              if (n && n.type === 'client' && n.pppoe && data.pppoe_status[n.pppoe]) {
                const st = data.pppoe_status[n.pppoe].status;
                if (st && n.status !== 'fault') {
                  n.status = st;
                }
              }
            });
          }

          state.nodes = remoteNodes;
          state.links = remoteLinks;
          saveLocal();
          renderAll();
        }
      } catch (e) {
        const badge = document.getElementById('syncStatusBadge');
        badge.className = 'badge badge-warn';
        badge.textContent = 'تعذر الاتصال';
      }
    }

    function playAlertBeep() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } catch (e) {}
    }

    function getSectorPolygon(lat, lng, radiusKm, azimuth, beamwidth) {
      const points = [[lat, lng]];
      const startAngle = azimuth - beamwidth / 2;
      const endAngle = azimuth + beamwidth / 2;
      const steps = 36;
      const earthRadius = 6371;

      for (let i = 0; i <= steps; i++) {
        const angle = startAngle + (i / steps) * (endAngle - startAngle);
        const brng = (angle * Math.PI) / 180;
        const lat1 = (lat * Math.PI) / 180;
        const lng1 = (lng * Math.PI) / 180;
        const dR = radiusKm / earthRadius;

        const lat2 = Math.asin(Math.sin(lat1) * Math.cos(dR) + Math.cos(lat1) * Math.sin(dR) * Math.cos(brng));
        const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(dR) * Math.cos(lat1), Math.cos(dR) - Math.sin(lat1) * Math.sin(lat2));

        points.push([(lat2 * 180) / Math.PI, (lng2 * 180) / Math.PI]);
      }
      points.push([lat, lng]);
      return points;
    }

    function calcDistanceKm(lat1, lon1, lat2, lon2) {
      const R = 6371;
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a = Math.sin(dLat / 2) ** 2 +
                Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function calcBearingDeg(lat1, lon1, lat2, lon2) {
      const phi1 = (lat1 * Math.PI) / 180;
      const phi2 = (lat2 * Math.PI) / 180;
      const dLambda = ((lon2 - lon1) * Math.PI) / 180;
      const y = Math.sin(dLambda) * Math.cos(phi2);
      const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
      return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    }

    function isClientInsideSector(client, sector) {
      if (!client || !sector) return true;
      const dist = calcDistanceKm(sector.lat, sector.lng, client.lat, client.lng);
      const maxRadius = Number(sector.radius || 2.5);
      if (dist > maxRadius) return false;

      const beam = Number(sector.beamwidth || 90);
      if (beam >= 360) return true;

      const bearing = calcBearingDeg(sector.lat, sector.lng, client.lat, client.lng);
      const az = Number(sector.azimuth || 0);
      let diff = Math.abs(bearing - az) % 360;
      if (diff > 180) diff = 360 - diff;
      return diff <= beam / 2;
    }

    map.on('click', (e) => {
      if (addMode) {
        addMode = false;
        map.getContainer().style.cursor = '';
        openNodeModal(null, e.latlng.lat, e.latlng.lng);
      }
    });

    function startAddMode() {
      addMode = true;
      linkMode = false;
      map.getContainer().style.cursor = 'crosshair';
      alert('اضغط على الموقع المطلوب على الخريطة لإضافة النقطة');
    }

    function startLinkMode() {
      const nodesList = Object.values(state.nodes);
      if (nodesList.length < 2) {
        alert('تحتاج إلى نقطتين على الأقل على الخريطة لإنشاء وصلة ربط');
        return;
      }
      linkMode = true;
      addMode = false;
      linkStartNodeId = null;
      alert('اضغط على النقطة الأولى على الخريطة ثم اضغط على النقطة الثانية لرسم وصلة الربط');
    }

    function handleNodeClickForLink(nodeId) {
      if (!linkMode) return false;
      if (!linkStartNodeId) {
        linkStartNodeId = nodeId;
        alert('تم تحديد النقطة الأولى. الآن اضغط على النقطة الثانية');
        return true;
      }
      if (linkStartNodeId === nodeId) {
        alert('اختر نقطة مختلفة لإتمام الوصلة');
        return true;
      }
      const id = 'link_' + Date.now();
      const link = { id, fromId: linkStartNodeId, toId: nodeId };
      state.links[id] = link;
      saveLocal();
      pushLinkToFirebase(link);
      linkMode = false;
      linkStartNodeId = null;
      renderAll();
      return true;
    }

    function renderAll() {
      markersLayer.clearLayers();
      linksLayer.clearLayers();
      sectorsLayer.clearLayers();

      const nodes = Object.values(state.nodes).filter(Boolean);
      const links = Object.values(state.links).filter(Boolean);

      const filterBar = document.getElementById('sectorFilterBar');
      if (selectedSectorId && state.nodes[selectedSectorId]) {
        const sec = state.nodes[selectedSectorId];
        const attached = nodes.filter(c => c.type === 'client' && c.sectorId === sec.id);
        const outsideCount = attached.filter(c => !isClientInsideSector(c, sec)).length;
        filterBar.classList.add('active');
        document.getElementById('sectorFilterText').innerHTML =
          `📡 <b>${escapeHtml(sec.name)}</b> (${sec.beamwidth || 90}°) | الزبائن: <b>${attached.length}</b>` +
          (outsideCount > 0 ? ` <span style="color:#fcd34d;">(⚠️ ${outsideCount} خارج الفتحة/المدى!)</span>` : '');
        const isoBtn = document.getElementById('isolateSectorBtn');
        isoBtn.textContent = isolateSelectedSector ? 'إظهار باقي زبائن الشبكة' : 'عزل زبائن هذا المرسل فقط';
        isoBtn.className = isolateSelectedSector ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-accent';
      } else {
        filterBar.classList.remove('active');
      }

      const clientsList = nodes.filter(n => n.type === 'client');
      const missingPppoeCount = clientsList.filter(c => !(c.pppoe || '').trim()).length;
      const clientsBadge = document.getElementById('clientsCounterBadge');
      if (clientsBadge) {
        clientsBadge.className = missingPppoeCount > 0 ? 'badge badge-warn' : 'badge badge-ok';
        clientsBadge.textContent = missingPppoeCount > 0
          ? `مشتركين: ${clientsList.length} (⚠️ ${missingPppoeCount} بلا PPPoE)`
          : `مشتركين: ${clientsList.length}`;
      }

      const faults = nodes.filter(n => n.status === 'fault');
      const faultBadge = document.getElementById('faultCounterBadge');
      const banner = document.getElementById('faultBanner');
      const workspace = document.getElementById('workspace');

      if (faults.length > 0) {
        faultBadge.className = 'badge badge-fault';
        faultBadge.textContent = `أعطال: ${faults.length}`;
        banner.classList.add('active');
        workspace.classList.add('has-banner');
        document.getElementById('faultBannerText').textContent = `⚠️ تنبيه عاجل: يوجد (${faults.length}) عطل نشط — ${faults[0].name}`;
        if (faults.length > lastFaultCount) playAlertBeep();
      } else {
        faultBadge.className = 'badge badge-ok';
        faultBadge.textContent = 'أعطال: 0';
        banner.classList.remove('active');
        workspace.classList.remove('has-banner');
      }
      lastFaultCount = faults.length;

      if (selectedSectorId && state.nodes[selectedSectorId]) {
        const sec = state.nodes[selectedSectorId];
        if (sec.type === 'sector') {
          const polyCoords = getSectorPolygon(
            Number(sec.lat),
            Number(sec.lng),
            Number(sec.radius || 2.5),
            Number(sec.azimuth || 0),
            Number(sec.beamwidth || 90)
          );
          L.polygon(polyCoords, {
            color: sec.color || '#0ea5e9',
            fillColor: sec.color || '#0ea5e9',
            fillOpacity: 0.22,
            weight: 2,
            dashArray: '6, 4'
          }).addTo(sectorsLayer);
        }
      }

      links.forEach(link => {
        const n1 = state.nodes[link.fromId];
        const n2 = state.nodes[link.toId];
        if (!n1 || !n2) return;
        const dist = calcDistanceKm(n1.lat, n1.lng, n2.lat, n2.lng);
        const isFault = n1.status === 'fault' || n2.status === 'fault';
        const line = L.polyline([[n1.lat, n1.lng], [n2.lat, n2.lng]], {
          color: isFault ? '#ef4444' : '#38bdf8',
          weight: 3,
          opacity: 0.85
        }).addTo(linksLayer);

        line.bindPopup(`
          <b>🔗 وصلة ربط</b><br/>
          من: ${escapeHtml(n1.name)}<br/>
          إلى: ${escapeHtml(n2.name)}<br/>
          المسافة: <b>${dist.toFixed(2)} كم</b><br/>
          <button class="btn btn-danger btn-sm" style="margin-top:6px;" onclick="deleteLink('${link.id}')">حذف الوصلة</button>
        `);
      });

      nodes.forEach(node => {
        if (node.type === 'client' && node.status !== 'fault') {
          if (selectedSectorId && isolateSelectedSector) {
            if (node.sectorId !== selectedSectorId) return;
          } else {
            if (!showAllClients) return;
          }
        }

        let outOfSector = false;
        let distToSectorKm = null;
        const effectiveSectorId = getEffectiveSectorIdForClient(node, state.nodes);
        if (node.type === 'client' && effectiveSectorId && state.nodes[effectiveSectorId]) {
          const parentSec = state.nodes[effectiveSectorId];
          distToSectorKm = calcDistanceKm(parentSec.lat, parentSec.lng, node.lat, node.lng);
          outOfSector = !isClientInsideSector(node, parentSec);
        }

        if (node.type === 'client' && node.sourceNodeId && state.nodes[node.sourceNodeId]) {
          const srcNode = state.nodes[node.sourceNodeId];
          const isSubFeed = (node.sourceKind === 'switch' || node.sourceKind === 'client');
          L.polyline([[srcNode.lat, srcNode.lng], [node.lat, node.lng]], {
            color: outOfSector ? '#f59e0b' : (isSubFeed ? '#38bdf8' : (node.status === 'ok' ? '#10b981' : '#64748b')),
            weight: isSubFeed ? 2.2 : 1.5,
            dashArray: isSubFeed ? '6, 4' : '4, 6',
            opacity: 0.85
          }).addTo(linksLayer);
        } else if (node.type === 'client' && effectiveSectorId && state.nodes[effectiveSectorId]) {
          const parentSec = state.nodes[effectiveSectorId];
          L.polyline([[parentSec.lat, parentSec.lng], [node.lat, node.lng]], {
            color: outOfSector ? '#f59e0b' : (node.status === 'ok' ? '#10b981' : '#64748b'),
            weight: 1.5,
            dashArray: '4, 6',
            opacity: 0.8
          }).addTo(linksLayer);
        }

        const colorMap = {
          ok: node.type === 'sector' ? (node.color || '#0ea5e9') : '#10b981',
          fault: '#ef4444',
          warn: '#f59e0b',
          offline: '#64748b'
        };
        const labelChar = node.type === 'tower' ? 'ب' : (node.type === 'switch' ? 'س' : (node.type === 'sector' ? 'م' : 'ز'));
        const classes = [
          'marker-pin',
          node.status === 'fault' ? 'marker-fault' : '',
          (node.type === 'client' && outOfSector) ? 'marker-out-of-sector' : ''
        ].filter(Boolean).join(' ');

        const iconHtml = `<div class="${classes}" style="background:${colorMap[node.status] || '#0ea5e9'}">${labelChar}</div>`;

        const marker = L.marker([node.lat, node.lng], {
          draggable: true,
          icon: L.divIcon({ className: '', html: iconHtml, iconSize: [28, 28], iconAnchor: [14, 14] })
        }).addTo(markersLayer);

        marker.on('dragend', (ev) => {
          const pos = ev.target.getLatLng();
          node.lat = Number(pos.lat.toFixed(6));
          node.lng = Number(pos.lng.toFixed(6));
          saveLocal();
          pushNodeToFirebase(node);
          renderAll();
        });

        marker.on('click', () => {
          if (handleNodeClickForLink(node.id)) return;
          if (node.type === 'sector') {
            selectedSectorId = node.id;
            isolateSelectedSector = true;
            renderAll();
          }
        });

        const statusLabels = {
          ok: 'يعمل بشكل طبيعي',
          fault: 'عطل / صيانة عاجلة',
          warn: 'إشارة ضعيفة / تنبيه',
          offline: 'غير متصل (Offline)'
        };

        let extraHtml = '';
        if (node.type === 'sector') {
          const preset = TRANSMITTER_PRESETS[node.modelKey] || TRANSMITTER_PRESETS.custom;
          const attachedClients = nodes.filter(c => c.type === 'client' && c.sectorId === node.id);
          extraHtml += `<div>الجهاز: <b>${escapeHtml(preset.label)}</b></div>`;
          extraHtml += `<div>الفتحة: <b>${node.beamwidth || 90}°</b> | الاتجاه: <b>${node.azimuth || 0}°</b> | المدى: <b>${node.radius || 2.5} كم</b></div>`;
          extraHtml += `<div>المشتركين المرتبطين: <b>${attachedClients.length}</b></div>`;
          extraHtml += `<button class="btn btn-primary btn-sm" style="margin-top:6px;width:100%;justify-content:center;" onclick="selectAndIsolateSector('${node.id}')">📡 عرض مثلث المرسل وعزل زبائنه</button>`;
        }
        if (node.type === 'client') {
          const srcName = (node.sourceNodeId && state.nodes[node.sourceNodeId]) ? state.nodes[node.sourceNodeId].name : '';
          const secName = (effectiveSectorId && state.nodes[effectiveSectorId]) ? state.nodes[effectiveSectorId].name : 'غير محدد';
          const sourceChainText = describeClientSourceChain(node, state.nodes);
          extraHtml += `<div>المستقبل: <b>${escapeHtml(node.device || 'Loco 5AC')}</b></div>`;
          extraHtml += `<div>مسار التغذية: <b>${escapeHtml(sourceChainText)}</b></div>`;
          if (srcName) {
            extraHtml += `<div>المغذي المباشر: <b>${escapeHtml(srcName)}</b></div>`;
          }
          extraHtml += `<div>المرسل الأساسي: <b>${escapeHtml(secName)}</b>${distToSectorKm !== null ? ` (${distToSectorKm.toFixed(2)} كم)` : ''}</div>`;
          extraHtml += `<div>PPPoE: <b>${escapeHtml(node.pppoe || 'غير مدخل!')}</b></div>`;
          if (!(node.pppoe || '').trim()) {
            extraHtml += `<div style="color:#fcd34d;font-weight:700;margin-top:2px;">⚠️ تنبيه: لم يُدخل اسم مستخدم PPPoE لهذا الزبون!</div>`;
          }
          if (outOfSector) {
            extraHtml += `<div style="color:#fcd34d;font-weight:700;margin-top:3px;">⚠️ تنبيه: موقع الزبون خارج فتحة/مدى المرسل المربوط عليه!</div>`;
          }
          if ((node.switchUsers || '').trim()) {
            extraHtml += `<div style="margin-top:4px;padding:6px;background:#09101c;border:1px solid #1e314d;border-radius:6px;">
              <div style="font-weight:700;color:#38bdf8;font-size:11px;">🔀 المشتركون على السويتش:</div>
              <div style="font-size:11px;white-space:pre-line;">${escapeHtml(node.switchUsers.trim())}</div>
            </div>`;
          }
          if (node.phone) {
            extraHtml += `<div style="margin-top:4px;display:flex;gap:4px;">
              <a class="btn btn-success btn-sm" href="tel:${escapeHtml(node.phone)}">📞 اتصال</a>
              <a class="btn btn-sm" target="_blank" href="https://wa.me/${escapeHtml(node.phone.replace(/^0/, '963'))}">💬 واتساب</a>
            </div>`;
          }
        }
        if ((node.type === 'tower' || node.type === 'switch') && node.device) {
          extraHtml += `<div>تجهيزات: ${escapeHtml(node.device)}</div>`;
        }

        const popupHtml = `
          <div style="line-height:1.6;">
            <div style="font-weight:800;font-size:13px;margin-bottom:2px;">${escapeHtml(node.name)}</div>
            <div>الحالة: <b>${statusLabels[node.status] || node.status}</b></div>
            ${node.ip ? `<div>IP: <code style="color:#38bdf8;">${escapeHtml(node.ip)}</code></div>` : ''}
            ${extraHtml}
            ${node.notes ? `<div style="color:#94a3b8;font-size:11px;margin-top:4px;">${escapeHtml(node.notes)}</div>` : ''}
            <div style="display:flex;gap:5px;margin-top:8px;flex-wrap:wrap;">
              <button class="btn btn-sm" onclick="openNodeModal('${node.id}')">✏️ تعديل</button>
              <a class="btn btn-accent btn-sm" target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${node.lat},${node.lng}">🧭 GPS</a>
            </div>
          </div>
        `;
        marker.bindPopup(popupHtml);
      });

      renderSidebar();
    }

    function renderSidebar() {
      const container = document.getElementById('sidebarContent');
      const query = (document.getElementById('searchInput').value || '').trim().toLowerCase();
      const nodes = Object.values(state.nodes).filter(Boolean);
      const links = Object.values(state.links).filter(Boolean);

      if (currentTab === 'links') {
        if (links.length === 0) {
          container.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:12px;padding:24px;">لا توجد وصلات ربط مضافة بعد.</div>`;
          return;
        }
        container.innerHTML = links.map(l => {
          const n1 = state.nodes[l.fromId];
          const n2 = state.nodes[l.toId];
          if (!n1 || !n2) return '';
          const dist = calcDistanceKm(n1.lat, n1.lng, n2.lat, n2.lng);
          return `
            <div class="card" onclick="map.fitBounds([[${n1.lat},${n1.lng}],[${n2.lat},${n2.lng}]], {padding:[60,60]})">
              <div class="card-header">
                <span class="card-title">🔗 ${escapeHtml(n1.name)} ↔ ${escapeHtml(n2.name)}</span>
                <span class="badge badge-ok">${dist.toFixed(2)} كم</span>
              </div>
            </div>
          `;
        }).join('');
        return;
      }

      let filtered = nodes.filter(n => {
        if (currentTab === 'towers') return n.type === 'tower' || n.type === 'sector';
        if (currentTab === 'clients') return n.type === 'client';
        if (currentTab === 'faults') return n.status === 'fault' || n.status === 'warn';
        return true;
      });

      if (query) {
        filtered = filtered.filter(n =>
          (n.name || '').toLowerCase().includes(query) ||
          (n.ip || '').toLowerCase().includes(query) ||
          (n.pppoe || '').toLowerCase().includes(query) ||
          (n.phone || '').toLowerCase().includes(query) ||
          (n.device || '').toLowerCase().includes(query) ||
          (n.switchUsers || '').toLowerCase().includes(query)
        );
      }

      if (filtered.length === 0) {
        container.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:12px;padding:24px;">لا توجد عناصر مسجلة في هذا القسم حالياً.<br/>اضغط <b>"+ إضافة نقطة"</b> للبدء.</div>`;
        return;
      }

      const badgeMap = {
        ok: '<span class="badge badge-ok">يعمل</span>',
        fault: '<span class="badge badge-fault">عطل</span>',
        warn: '<span class="badge badge-warn">تنبيه</span>',
        offline: '<span class="badge badge-offline">غير متصل</span>'
      };

      container.innerHTML = filtered.map(n => {
        const iconChar = n.type === 'tower' ? '🗼' : (n.type === 'switch' ? '🔀' : (n.type === 'sector' ? '📡' : '🏠'));
        return `
        <div class="card ${selectedSectorId === n.id ? 'selected' : ''}" onclick="focusNode('${n.id}')">
          <div class="card-header">
            <span class="card-title">${iconChar} ${escapeHtml(n.name)}</span>
            <div style="display:flex;align-items:center;gap:5px;">
              ${badgeMap[n.status] || ''}
              <button type="button" class="btn btn-sm" onclick="event.stopPropagation(); openNodeModal('${n.id}')" title="تعديل">✏️</button>
            </div>
          </div>
          <div class="card-meta">
            ${n.type === 'sector' ? `<span>فتحة ${n.beamwidth || 90}° | اتجاه ${n.azimuth || 0}° | مدى ${n.radius || 2.5} كم</span>` : ''}
            ${n.type === 'switch' && n.device ? `<span>${escapeHtml(n.device)}</span>` : ''}
            ${n.type === 'client' && n.device ? `<span>${escapeHtml(n.device)}</span>` : ''}
            ${n.type === 'client' ? `<span>${escapeHtml(describeClientSourceChain(n, state.nodes))}</span>` : ''}
            ${n.type === 'client' ? `<span>PPPoE: ${escapeHtml((n.pppoe || '').trim() || '⚠️ مفقود')}</span>` : (n.pppoe ? `<span>PPPoE: ${escapeHtml(n.pppoe)}</span>` : '')}
            ${n.ip ? `<span>IP: ${escapeHtml(n.ip)}</span>` : ''}
            ${(n.switchUsers || '').trim() ? `<span>🔀 سويتش: ${escapeHtml(n.switchUsers.trim().replace(/\n+/g, ' | '))}</span>` : ''}
          </div>
        </div>
      `}).join('');
    }

    function focusNode(id) {
      const n = state.nodes[id];
      if (!n) return;
      if (n.type === 'sector') {
        selectedSectorId = n.id;
        isolateSelectedSector = true;
      }
      if (n.type === 'client') {
        showAllClients = true;
        if (selectedSectorId && n.sectorId !== selectedSectorId) {
          isolateSelectedSector = false;
        }
      }
      updateToggleButtons();
      renderAll();
      map.setView([n.lat, n.lng], 16);
      if (window.innerWidth <= 820) toggleSidebar(false);
    }

    function selectAndIsolateSector(sectorId) {
      selectedSectorId = sectorId;
      isolateSelectedSector = true;
      renderAll();
    }

    function toggleIsolateSectorClients() {
      isolateSelectedSector = !isolateSelectedSector;
      renderAll();
    }

    function clearSelectedSector() {
      selectedSectorId = null;
      isolateSelectedSector = false;
      renderAll();
    }

    function toggleShowClients() {
      if (selectedSectorId && isolateSelectedSector) {
        isolateSelectedSector = false;
      }
      showAllClients = !showAllClients;
      updateToggleButtons();
      renderAll();
    }

    function updateToggleButtons() {
      const btn = document.getElementById('toggleClientsBtn');
      btn.classList.toggle('active', showAllClients);
      btn.textContent = showAllClients ? '👥 إخفاء جميع المستقبلات' : '👥 إظهار جميع المستقبلات';
    }

    function focusFirstFault() {
      const f = Object.values(state.nodes).find(n => n && n.status === 'fault');
      if (f) focusNode(f.id);
    }

    function switchTab(tab) {
      currentTab = tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      renderSidebar();
    }

    function toggleSidebar(force) {
      const sb = document.getElementById('sidebar');
      if (typeof force === 'boolean') sb.classList.toggle('open', force);
      else sb.classList.toggle('open');
    }

    function toggleMapLayer() {
      isSatellite = !isSatellite;
      const btn = document.getElementById('toggleSatelliteBtn');
      if (isSatellite) {
        if (map.hasLayer(cartoStreetLayer)) map.removeLayer(cartoStreetLayer);
        if (map.hasLayer(googleStreetLayer)) map.removeLayer(googleStreetLayer);
        activeBaseLayer = satelliteLayer.addTo(map);
        btn.classList.add('active');
        btn.textContent = '🗺️ خريطة الشوارع';
      } else {
        if (map.hasLayer(satelliteLayer)) map.removeLayer(satelliteLayer);
        activeBaseLayer = (streetErrCount >= 5 ? googleStreetLayer : cartoStreetLayer).addTo(map);
        btn.classList.remove('active');
        btn.textContent = '🛰️ قمر صناعي';
      }
    }

    function jumpToRegion(val) {
      if (!val) return;
      const [lat, lng, zoom] = val.split(',').map(Number);
      map.setView([lat, lng], zoom || 15);
    }

    function locateUser() {
      if (!navigator.geolocation) return alert('المتصفح لا يدعم تحديد الموقع');
      navigator.geolocation.getCurrentPosition(
        pos => map.setView([pos.coords.latitude, pos.coords.longitude], 16),
        () => alert('تعذر الحصول على موقعك الحالي')
      );
    }

    // Node Modal Management
    function getEffectiveSectorIdForClient(client, nodesMap, visited = new Set()) {
      if (!client || visited.has(client.id)) return client?.sectorId || '';
      visited.add(client.id);
      if (client.sectorId && nodesMap[client.sectorId]) return client.sectorId;
      if (client.sourceNodeId && nodesMap[client.sourceNodeId]) {
        const src = nodesMap[client.sourceNodeId];
        if (src.type === 'sector') return src.id;
        if (src.type === 'client') return getEffectiveSectorIdForClient(src, nodesMap, visited);
        if (src.parentId && nodesMap[src.parentId]) {
          const grand = nodesMap[src.parentId];
          if (grand.type === 'sector') return grand.id;
          if (grand.type === 'client') return getEffectiveSectorIdForClient(grand, nodesMap, visited);
        }
      }
      return '';
    }

    function describeClientSourceChain(client, nodesMap) {
      if (!client) return '';
      const src = client.sourceNodeId ? nodesMap[client.sourceNodeId] : null;
      const kind = client.sourceKind || (src ? (src.type === 'client' ? 'client' : (src.type === 'switch' ? 'switch' : (src.type === 'tower' ? 'tower' : 'sector'))) : 'sector');
      if (kind === 'tower') {
        return src ? `رئيسي: ${src.name}` : 'رئيسي: برج/سيرفر';
      }
      if (kind === 'switch') {
        return src ? `علبة/سويتش: ${src.name}` : 'عبر علبة/سويتش';
      }
      if (kind === 'client') {
        return src ? `من مستقبل: ${src.name}` : 'من مستقبل آخر';
      }
      return src ? `مرسل: ${src.name}` : (client.sectorId && nodesMap[client.sectorId] ? `مرسل: ${nodesMap[client.sectorId].name}` : 'مصدر غير محدد');
    }

    function populateClientSourceOptions(selectedSourceId = '') {
      const kind = document.getElementById('clientSourceKind').value;
      const select = document.getElementById('clientSourceNodeId');
      const label = document.getElementById('clientSourceNodeLabel');
      const currentId = document.getElementById('nodeId').value;
      const allNodes = Object.values(state.nodes).filter(n => n && n.id !== currentId);

      let candidates = [];
      if (kind === 'sector') {
        label.textContent = 'المرسل الذي يستقبل منه الزبون';
        candidates = allNodes.filter(n => n.type === 'sector');
      } else if (kind === 'switch') {
        label.textContent = 'علبة التوزيع / السويتش المغذية';
        candidates = allNodes.filter(n => n.type === 'switch' || n.type === 'tower');
      } else if (kind === 'client') {
        label.textContent = 'المستقبل / الزبون المغذي (مشاركة أو سويتش)';
        candidates = allNodes.filter(n => n.type === 'client');
      } else {
        label.textContent = 'البرج أو السيرفر الرئيسي المغذي';
        candidates = allNodes.filter(n => n.type === 'tower');
      }

      const quickTypeSelect = document.getElementById('quickFeederType');
      if (quickTypeSelect) {
        if (kind === 'switch') quickTypeSelect.value = 'switch';
        else if (kind === 'tower') quickTypeSelect.value = 'tower';
        else quickTypeSelect.value = 'sector';
        syncQuickFeederType();
      }

      select.innerHTML = '<option value="">-- اختر الجهة المغذية --</option>' +
        '<option value="__QUICK_NEW__">⚡ إنشاء جهة مغذية جديدة تلقائياً عند الحفظ</option>' +
        candidates.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
      if (selectedSourceId) {
        select.value = selectedSourceId;
      }
      syncClientSectorFromSource();
      handleClientSourceChange();
    }

    function toggleQuickFeederBox(forceShow = null) {
      const box = document.getElementById('quickFeederBox');
      if (!box) return;
      const shouldShow = typeof forceShow === 'boolean' ? forceShow : (box.style.display === 'none');
      box.style.display = shouldShow ? 'block' : 'none';
      const select = document.getElementById('clientSourceNodeId');
      if (shouldShow && select && select.value !== '__QUICK_NEW__') {
        select.value = '__QUICK_NEW__';
      } else if (!shouldShow && select && select.value === '__QUICK_NEW__') {
        select.value = '';
      }
    }

    function handleClientSourceChange() {
      const select = document.getElementById('clientSourceNodeId');
      const box = document.getElementById('quickFeederBox');
      if (!select || !box) return;
      box.style.display = (select.value === '__QUICK_NEW__') ? 'block' : 'none';
      syncClientSectorFromSource();
    }

    function syncQuickFeederType() {
      const qType = document.getElementById('quickFeederType')?.value || 'sector';
      document.querySelectorAll('.quick-sector-only').forEach(el => {
        el.style.display = (qType === 'sector') ? 'block' : 'none';
      });
    }

    function syncClientSectorFromSource() {
      const kind = document.getElementById('clientSourceKind').value;
      const srcId = document.getElementById('clientSourceNodeId').value;
      const secSelect = document.getElementById('clientSectorId');
      if (!srcId || !state.nodes[srcId]) return;
      const src = state.nodes[srcId];
      if (kind === 'sector' && src.type === 'sector') {
        secSelect.value = src.id;
      } else if (kind === 'client' && src.type === 'client') {
        const inherited = getEffectiveSectorIdForClient(src, state.nodes);
        if (inherited) secSelect.value = inherited;
      } else if (src.parentId && state.nodes[src.parentId] && state.nodes[src.parentId].type === 'sector') {
        secSelect.value = src.parentId;
      }
    }

    function openNodeModal(id = null, lat = null, lng = null) {
      const form = document.getElementById('nodeForm');
      form.reset();

      const secSelect = document.getElementById('clientSectorId');
      const sectors = Object.values(state.nodes).filter(n => n && n.type === 'sector');
      secSelect.innerHTML = '<option value="">-- اختياري / تلقائي --</option>' +
        sectors.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');

      const hwParentSelect = document.getElementById('hwParentId');
      const feederNodes = Object.values(state.nodes).filter(n => n && (n.type === 'tower' || n.type === 'sector' || n.type === 'client'));
      hwParentSelect.innerHTML = '<option value="">-- نقطة رئيسية / سيرفر --</option>' +
        feederNodes.map(f => `<option value="${f.id}">${escapeHtml(f.name)}</option>`).join('');

      if (id && state.nodes[id]) {
        const n = state.nodes[id];
        document.getElementById('nodeModalTitle').textContent = 'تعديل بيانات النقطة';
        document.getElementById('nodeId').value = n.id;
        document.getElementById('nodeType').value = n.type;
        document.getElementById('nodeStatus').value = n.status;
        document.getElementById('nodeName').value = n.name || '';
        document.getElementById('nodeLat').value = n.lat;
        document.getElementById('nodeLng').value = n.lng;
        document.getElementById('nodeIp').value = n.ip || '';
        document.getElementById('towerDevice').value = (n.type === 'tower' || n.type === 'switch') ? (n.device || '') : '';
        document.getElementById('hwParentId').value = n.parentId || '';
        document.getElementById('sectorModel').value = n.modelKey || 'sector_90';
        document.getElementById('sectorBeamwidth').value = n.beamwidth ?? 90;
        document.getElementById('sectorAzimuth').value = n.azimuth ?? 0;
        document.getElementById('sectorRadius').value = n.radius ?? 2.5;
        document.getElementById('sectorColor').value = n.color || '#0ea5e9';
        document.getElementById('clientDevice').value = n.type === 'client' ? (n.device || 'Loco 5AC') : 'Loco 5AC';
        document.getElementById('clientSourceKind').value = n.sourceKind || 'sector';
        populateClientSourceOptions(n.sourceNodeId || n.sectorId || '');
        document.getElementById('clientPppoe').value = n.pppoe || '';
        document.getElementById('clientPhone').value = n.phone || '';
        document.getElementById('clientSwitchUsers').value = n.switchUsers || '';
        document.getElementById('clientSectorId').value = n.sectorId || '';
        document.getElementById('nodeNotes').value = n.notes || '';
        document.getElementById('deleteNodeBtn').style.display = 'inline-flex';
      } else {
        document.getElementById('nodeModalTitle').textContent = 'إضافة نقطة جديدة';
        document.getElementById('nodeId').value = '';
        document.getElementById('nodeLat').value = lat ? lat.toFixed(6) : map.getCenter().lat.toFixed(6);
        document.getElementById('nodeLng').value = lng ? lng.toFixed(6) : map.getCenter().lng.toFixed(6);
        document.getElementById('sectorModel').value = 'sector_90';
        document.getElementById('sectorBeamwidth').value = TRANSMITTER_PRESETS.sector_90.beamwidth;
        document.getElementById('sectorRadius').value = TRANSMITTER_PRESETS.sector_90.radius;
        document.getElementById('clientDevice').value = 'Loco 5AC';
        document.getElementById('clientSourceKind').value = 'sector';
        populateClientSourceOptions('');
        document.getElementById('deleteNodeBtn').style.display = 'none';
      }

      toggleNodeTypeFields();
      openModal('nodeModal');
    }

    function applyTransmitterPreset() {
      const key = document.getElementById('sectorModel').value;
      const preset = TRANSMITTER_PRESETS[key];
      if (!preset) return;
      document.getElementById('sectorBeamwidth').value = preset.beamwidth;
      if (key !== 'custom') {
        document.getElementById('sectorRadius').value = preset.radius;
      }
    }

    function toggleNodeTypeFields() {
      const type = document.getElementById('nodeType').value;
      const showHw = (type === 'tower' || type === 'switch');
      document.querySelectorAll('.tower-field').forEach(el => el.style.display = showHw ? 'block' : 'none');
      const hwLabel = document.getElementById('towerDeviceLabel');
      if (hwLabel) {
        hwLabel.textContent = type === 'switch' ? 'مواصفات / منافذ علبة التوزيع أو السويتش' : 'ملاحظة / تجهيزات البرج';
      }
      document.querySelectorAll('.sector-field').forEach(el => el.style.display = type === 'sector' ? 'block' : 'none');
      document.querySelectorAll('.client-field').forEach(el => el.style.display = type === 'client' ? 'block' : 'none');
    }

    function editSelectedSector() {
      if (selectedSectorId && state.nodes[selectedSectorId]) {
        openNodeModal(selectedSectorId);
      }
    }

    function saveNode(e) {
      e.preventDefault();
      const existingId = document.getElementById('nodeId').value;
      const id = existingId || ('node_' + Date.now());
      const type = document.getElementById('nodeType').value;

      const node = {
        id,
        type,
        status: document.getElementById('nodeStatus').value,
        name: document.getElementById('nodeName').value.trim(),
        lat: Number(document.getElementById('nodeLat').value),
        lng: Number(document.getElementById('nodeLng').value),
        ip: document.getElementById('nodeIp').value.trim(),
        notes: document.getElementById('nodeNotes').value.trim(),
        updatedAt: Date.now()
      };

      if (type === 'tower' || type === 'switch') {
        node.device = document.getElementById('towerDevice').value.trim();
        node.parentId = document.getElementById('hwParentId').value || '';
      }

      if (type === 'sector') {
        const modelKey = document.getElementById('sectorModel').value;
        const preset = TRANSMITTER_PRESETS[modelKey] || TRANSMITTER_PRESETS.custom;
        node.modelKey = modelKey;
        node.device = preset.label;
        node.beamwidth = Number(document.getElementById('sectorBeamwidth').value || preset.beamwidth);
        node.azimuth = Number(document.getElementById('sectorAzimuth').value || 0);
        node.radius = Number(document.getElementById('sectorRadius').value || preset.radius);
        node.color = document.getElementById('sectorColor').value || '#0ea5e9';
      }

      if (type === 'client') {
        node.device = document.getElementById('clientDevice').value || 'Loco 5AC';
        node.sourceKind = document.getElementById('clientSourceKind').value || 'sector';
        let rawSourceId = document.getElementById('clientSourceNodeId').value || '';
        const quickName = (document.getElementById('quickFeederName')?.value || '').trim();
        const quickBoxOpen = document.getElementById('quickFeederBox')?.style.display !== 'none';

        if (rawSourceId === '__QUICK_NEW__' || (quickBoxOpen && quickName)) {
          const feederType = document.getElementById('quickFeederType')?.value || (node.sourceKind === 'switch' ? 'switch' : (node.sourceKind === 'tower' ? 'tower' : 'sector'));
          const feederId = 'node_' + (Date.now() + 1);
          const useOffset = document.getElementById('quickFeederOffsetCoords')?.checked !== false;
          const feederLat = useOffset ? Number((node.lat + 0.0012).toFixed(6)) : node.lat;
          const feederLng = useOffset ? Number((node.lng - 0.0012).toFixed(6)) : node.lng;
          const defaultLabel = feederType === 'switch'
            ? `علبة تغذية ${node.name}`
            : (feederType === 'tower' ? `برج تغذية ${node.name}` : `مرسل تغذية ${node.name}`);

          const feederNode = {
            id: feederId,
            type: feederType,
            status: 'ok',
            name: quickName || defaultLabel,
            lat: feederLat,
            lng: feederLng,
            ip: '',
            notes: 'أُنشئ تلقائياً عند إضافة المشترك/الحساب',
            updatedAt: Date.now()
          };

          if (feederType === 'sector') {
            const bw = Number(document.getElementById('quickFeederBeam')?.value || 90);
            const az = Number(document.getElementById('quickFeederAzimuth')?.value || 0);
            const rad = Number(document.getElementById('quickFeederRadius')?.value || 2.5);
            feederNode.modelKey = bw === 120 ? 'sector_120' : (bw === 90 ? 'sector_90' : 'custom');
            feederNode.device = (TRANSMITTER_PRESETS[feederNode.modelKey] || TRANSMITTER_PRESETS.custom).label;
            feederNode.beamwidth = bw;
            feederNode.azimuth = az;
            feederNode.radius = rad;
            feederNode.color = '#0ea5e9';
          } else {
            feederNode.device = feederType === 'switch' ? 'Switch' : 'Tower';
            feederNode.parentId = '';
          }

          state.nodes[feederId] = feederNode;
          pushNodeToFirebase(feederNode);
          const autoLinkId = 'link_' + (Date.now() + 2);
          const autoLink = { id: autoLinkId, fromId: feederId, toId: id };
          state.links[autoLinkId] = autoLink;
          pushLinkToFirebase(autoLink);
          rawSourceId = feederId;
          if (feederType === 'sector') {
            document.getElementById('clientSectorId').value = feederId;
          }
        }

        node.sourceNodeId = rawSourceId;
        node.pppoe = document.getElementById('clientPppoe').value.trim();
        node.phone = document.getElementById('clientPhone').value.trim();
        node.switchUsers = document.getElementById('clientSwitchUsers').value.trim();
        let secId = document.getElementById('clientSectorId').value;
        if (!secId && node.sourceNodeId && state.nodes[node.sourceNodeId]) {
          if (state.nodes[node.sourceNodeId].type === 'sector') secId = node.sourceNodeId;
          else if (state.nodes[node.sourceNodeId].type === 'client') secId = getEffectiveSectorIdForClient(state.nodes[node.sourceNodeId], state.nodes);
          else if (state.nodes[node.sourceNodeId].parentId) secId = state.nodes[node.sourceNodeId].parentId;
        }
        node.sectorId = secId || '';
      }

      state.nodes[id] = node;
      saveLocal();
      pushNodeToFirebase(node);
      closeModal('nodeModal');
      renderAll();
    }

    function deleteCurrentNode() {
      const id = document.getElementById('nodeId').value;
      if (!id || !confirm('هل أنت متأكد من حذف هذه النقطة؟')) return;
      delete state.nodes[id];
      Object.keys(state.links).forEach(lid => {
        if (state.links[lid].fromId === id || state.links[lid].toId === id) {
          delete state.links[lid];
          deleteLinkFromFirebase(lid);
        }
      });
      if (selectedSectorId === id) selectedSectorId = null;
      saveLocal();
      deleteNodeFromFirebase(id);
      closeModal('nodeModal');
      renderAll();
    }

    function deleteLink(id) {
      delete state.links[id];
      saveLocal();
      deleteLinkFromFirebase(id);
      renderAll();
    }

    function openModal(id) {
      if (id === 'mikrotikModal') prepareMikrotikModal();
      document.getElementById(id).classList.add('open');
    }

    function closeModal(id) {
      document.getElementById(id).classList.remove('open');
    }

    function switchMtTab(tab) {
      document.getElementById('mtNetwatchSection').style.display = tab === 'netwatch' ? 'block' : 'none';
      document.getElementById('mtPppoeSection').style.display = tab === 'pppoe' ? 'block' : 'none';
      document.getElementById('mtTabNetwatch').classList.toggle('btn-primary', tab === 'netwatch');
      document.getElementById('mtTabPppoe').classList.toggle('btn-primary', tab === 'pppoe');
    }

    function prepareMikrotikModal() {
      const select = document.getElementById('mtNodeSelect');
      const towers = Object.values(state.nodes).filter(n => n && (n.type === 'tower' || n.type === 'sector'));
      select.innerHTML = towers.length
        ? towers.map(t => `<option value="${t.id}">${escapeHtml(t.name)} (${escapeHtml(t.ip || 'بدون IP')})</option>`).join('')
        : '<option value="NODE_ID">أضف برجاً أو مرسلاً أولاً على الخريطة</option>';
      updateMikrotikScripts();
    }

    function updateMikrotikScripts() {
      const baseUrl = config.firebaseUrl || 'https://YOUR-PROJECT-ID-default-rtdb.firebaseio.com';
      const nodeId = document.getElementById('mtNodeSelect').value || 'NODE_ID';

      document.getElementById('mtDownCode').textContent =
        `/tool fetch url="${baseUrl}/future_network_map/nodes/${nodeId}.json" http-method=patch http-data="{\"status\":\"fault\"}" keep-result=no`;

      document.getElementById('mtUpCode').textContent =
        `/tool fetch url="${baseUrl}/future_network_map/nodes/${nodeId}.json" http-method=patch http-data="{\"status\":\"ok\"}" keep-result=no`;

      document.getElementById('mtPppoeUpCode').textContent =
        `/tool fetch url="${baseUrl}/future_network_map/pppoe_status/$user.json" http-method=put http-data="{\"status\":\"ok\"}" keep-result=no`;

      document.getElementById('mtPppoeDownCode').textContent =
        `/tool fetch url="${baseUrl}/future_network_map/pppoe_status/$user.json" http-method=put http-data="{\"status\":\"offline\"}" keep-result=no`;
    }

    function copyText(elementId) {
      const text = document.getElementById(elementId).textContent;
      navigator.clipboard.writeText(text).then(() => alert('تم نسخ الكود بنجاح'));
    }

    function exportData() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `future-network-backup-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
    }

    function importData(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          state.nodes = parsed.nodes || {};
          state.links = parsed.links || {};
          saveLocal();
          pushFullStateToFirebase();
          renderAll();
          alert('تم استيراد البيانات بنجاح');
        } catch (err) {
          alert('ملف غير صالح');
        }
      };
      reader.readAsText(file);
    }

    function clearAllData() {
      if (!confirm('تحذير: سيتم حذف جميع الأبراج والمرسلات والمشتركين والوصلات نهائياً. هل أنت متأكد؟')) return;
      state = { nodes: {}, links: {} };
      selectedSectorId = null;
      saveLocal();
      pushFullStateToFirebase();
      renderAll();
      closeModal('firebaseModal');
    }

    function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]));
    }

    init();
  </script>
</body>
</html>
