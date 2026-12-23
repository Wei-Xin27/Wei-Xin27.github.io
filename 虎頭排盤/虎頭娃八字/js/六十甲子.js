// 六十甲子：每個干支配的卦象，以及干支暗合（天干與地支藏干相合）
// 卦象：六十甲子配六十卦（《周易參同契》卦氣直日次序），依《周易》卦序，去掉乾、坤、坎、離四正卦，
//       甲子＝屯、乙丑＝蒙 …… 癸亥＝未濟
// 暗合：本柱天干與本柱地支藏干成五合（甲己、乙庚、丙辛、丁壬、戊癸），藏干依 本氣、中氣、餘氣 排序

var 六十甲子天干 = "甲乙丙丁戊己庚辛壬癸";
var 六十甲子地支 = "子丑寅卯辰巳午未申酉戌亥";
var 六十甲子五合 = {"甲": ["己", "土"], "己": ["甲", "土"], "乙": ["庚", "金"], "庚": ["乙", "金"], "丙": ["辛", "水"], "辛": ["丙", "水"], "丁": ["壬", "木"], "壬": ["丁", "木"], "戊": ["癸", "火"], "癸": ["戊", "火"]};
var 六十甲子藏干位 = ["本氣", "中氣", "餘氣"];
var 六十甲子八卦符 = {"乾": "☰", "兌": "☱", "離": "☲", "震": "☳", "巽": "☴", "坎": "☵", "艮": "☶", "坤": "☷"};
var 六十甲子八卦象 = {"乾": "天", "兌": "澤", "離": "火", "震": "雷", "巽": "風", "坎": "水", "艮": "山", "坤": "地"};
var 六十甲子四柱名 = ["年", "月", "日", "時"];
// 每個干支的短備註：依所配卦的卦義，說明這個甲子帶的象（順序同甲子到癸亥）
var 六十甲子卦意 = [
    "初生艱難，積蓄待發","啟蒙未明，需人教導","守時等待，飲食宴樂","爭辯是非，口舌官非","帶眾出征，紀律統領",
    "親比相輔，人緣擇友","小有積蓄，力量未足","如履虎尾，謹慎守禮","天地交泰，通順安康","閉塞不通，宜守待時",
    "志同道合，和同於眾","豐盛富有，光明盛大","謙遜內斂，先屈後伸","愉悅安樂，順勢而動","隨時應變，隨緣從人",
    "積弊待治，革舊除腐","居高臨下，漸進興盛","靜觀審視，以身示範","咬合除阻，明斷是非","文飾美觀，重外在修飾",
    "剝落衰減，宜止不宜進","一陽來復，否極泰來","真實無妄，防意外之變","厚積儲備，蓄德待發","頤養之道，口食養生",
    "負擔過重，非常之時","感應相通，情感相吸","持之以恆，長久守常","退避隱遁，遠離小人","陽剛強盛，勿恃力妄動",
    "日出上進，晉升顯達","光明受損，韜光養晦","重視家庭，內外有序","乖離背違，求同存異","行路艱難，見險知止",
    "解困緩難，雷雨舒散","減損奉獻，損下益上","增益得利，宜有作為","決斷果敢，除去小人","不期而遇，邂逅之緣",
    "聚集會合，人潮匯聚","循序上升，積小成高","困頓窮乏，言不見信","恆常滋養，德澤不竭","變革更新，去舊立新",
    "鼎新取新，穩重成器","震動驚起，臨危不亂","止靜守定，適可而止","循序漸進，穩步成事","婚嫁之象，名分不正",
    "盛大豐滿，盛極防衰","羈旅在外，漂泊難安","順入滲透，謙順聽從","喜悅言談，口才親和","離散化解，疏通消散",
    "節制有度，知止守分","誠信感通，信實在心","小事可為，宜下不宜上","功成圓滿，防盛後生亂","事未完成，尚待努力"
];


// 六十甲子配的卦序（《周易》卦序 1~64，去掉 1 乾、2 坤、29 坎、30 離），共 60 個
function 六十甲子卦序表() {
    var 序 = [];
    for (var n = 1; n <= 64; n++) {
        if (n == 1 || n == 2 || n == 29 || n == 30) continue;
        序.push(n);
    }
    return 序;
}


// 回傳 60 筆：{干支, 干, 支, 旬, 納音, 卦, 暗合[]}，順序由甲子到癸亥
function 六十甲子資料() {
    var 卦序表 = 六十甲子卦序表();
    var 卦矩陣 = 六十四卦矩陣();
    var 資料 = [];

    for (var i = 0; i < 60; i++) {
        var 干 = 六十甲子天干.substr(i % 10, 1);
        var 支 = 六十甲子地支.substr(i % 12, 1);
        var 卦 = null;
        for (var k = 0; k < 卦矩陣.length; k++) {
            if (卦矩陣[k].卦序 == 卦序表[i]) { 卦 = 卦矩陣[k]; break; }
        }
        資料.push({
            "干支": 干 + 支, "干": 干, "支": 支, "旬": Math.floor(i / 10),
            "納音": 六十干支屬性(干 + 支, "納音"),
            "卦": 卦, "備註": 六十甲子卦意[i],
            "暗合": 六十甲子暗合(干, 支)
        });
    }
    return 資料;
}


// 天干與本柱地支藏干的暗合，回傳 [{藏干, 位, 位序, 合化}]
function 六十甲子暗合(干, 支) {
    var 藏干 = 地支屬性(支, "藏干");
    var 結果 = [];
    var 合 = 六十甲子五合[干];
    for (var i = 0; i < 藏干.length; i++) {
        if (藏干.substr(i, 1) == 合[0]) 結果.push({"藏干": 合[0], "位": 六十甲子藏干位[i], "位序": i, "合化": 合[1]});
    }
    return 結果;
}


function 六十甲子字(字) {
    var 顏色 = (typeof 干支五行字體顏色 === "function") ? 干支五行字體顏色(字, "CSS") : "";
    return '<b class="' + 顏色 + '">' + 字 + '</b>';
}


// 六爻碼由初爻到上爻（1 陽 0 陰），畫的時候上爻在最上面
function 六十甲子卦圖(六爻碼) {
    var html = '<span class="jz-gua">';
    for (var i = 5; i >= 0; i--) html += '<i class="' + (六爻碼.substr(i, 1) == "1" ? "yang" : "yin") + '"></i>';
    return html + '</span>';
}


function 六十甲子卦HTML(卦, 備註) {
    if (卦 === null) return "";
    var 上 = 卦.上卦, 下 = 卦.下卦;
    return 六十甲子卦圖(卦.六爻碼) +
        '<span class="jz-gua-text"><span class="jz-gua-name">' + 卦.卦名 + '</span>' +
        '<span class="jz-gua-sub">上' + 上 + 六十甲子八卦符[上] + 六十甲子八卦象[上] + '　下' + 下 + 六十甲子八卦符[下] + 六十甲子八卦象[下] + '・第' + 卦.卦序 + '卦</span>' + ((備註 === undefined) ? '' : '<span class="jz-gua-note">' + 備註 + '</span>') + '</span>';
}


function 六十甲子暗合HTML(暗合, 干, 支) {
    if (暗合.length == 0) return '<span class="jz-none">—</span>';
    var html = "";
    for (var i = 0; i < 暗合.length; i++) {
        var a = 暗合[i];
        html += '<span class="jz-am jz-am-' + a.位 + '">' + 干 + a.藏干 + '合' + a.合化 + '<i>' + 支 + '中' + a.藏干 + '・' + a.位 + '</i></span>';
    }
    return html;
}


function 六十甲子速查() {
    var 資料 = 六十甲子資料();
    var 旬名 = ["甲子旬", "甲戌旬", "甲申旬", "甲午旬", "甲辰旬", "甲寅旬"];
    var 暗合數 = 0, 本氣數 = 0;
    for (var i = 0; i < 資料.length; i++) {
        if (資料[i].暗合.length > 0) 暗合數++;
        for (var j = 0; j < 資料[i].暗合.length; j++) if (資料[i].暗合[j].位序 == 0) { 本氣數++; break; }
    }

    var html = '<div class="jz-panel" id="jz-panel"><div class="jz-main-title">六十甲子　卦象・干支暗合</div>';
    html += '<div class="jz-intro">六十甲子配六十卦（甲子屯、乙丑蒙 ⋯ 癸亥未濟）。干支暗合：天干與同柱地支所藏之干相合（甲己、乙庚、丙辛、丁壬、戊癸）。</div>';
    html += '<div id="jz-命盤" class="jz-mine"></div>';
    html += '<div class="jz-filter-bar"><span>篩選：</span>' +
        '<a href="javascript:void(0)" class="jz-filter jz-on" data-f="all">全部 60</a>' +
        '<a href="javascript:void(0)" class="jz-filter" data-f="am">有暗合 ' + 暗合數 + '</a>' +
        '<a href="javascript:void(0)" class="jz-filter" data-f="bq">本氣暗合 ' + 本氣數 + '</a>' +
        '<a href="javascript:void(0)" class="jz-filter" data-f="mine">命盤四柱</a></div>';

    html += '<table class="jz-table"><thead><tr><th>干支</th><th>納音</th><th>卦象</th><th>干支暗合</th></tr></thead><tbody>';
    for (var n = 0; n < 資料.length; n++) {
        var d = 資料[n];
        if (n % 10 == 0) html += '<tr class="jz-xun"><td colspan="4">' + 旬名[d.旬] + '</td></tr>';
        var 本氣 = (d.暗合.length > 0 && d.暗合[0].位序 == 0) ? 1 : 0;
        html += '<tr class="jz-row" data-gz="' + d.干支 + '" data-am="' + (d.暗合.length > 0 ? 1 : 0) + '" data-bq="' + 本氣 + '">' +
            '<td class="jz-gz">' + 六十甲子字(d.干) + 六十甲子字(d.支) + '<span class="jz-who"></span></td>' +
            '<td class="jz-ny">' + d.納音 + '</td>' +
            '<td class="jz-gua-cell">' + 六十甲子卦HTML(d.卦, d.備註) + '</td>' +
            '<td class="jz-am-cell">' + 六十甲子暗合HTML(d.暗合, d.干, d.支) + '</td></tr>';
    }
    html += '</tbody></table></div>';
    return html;
}  // end function 六十甲子速查


// 排盤後：標出命盤四柱，並在上方列出四柱的卦象與暗合
function 更新六十甲子(命盤) {
    var 柱 = [
        命盤.年干.天干 + 命盤.年支.地支, 命盤.月干.天干 + 命盤.月支.地支,
        命盤.日干.天干 + 命盤.日支.地支, 命盤.時干.天干 + 命盤.時支.地支
    ];
    var $面板 = $("#jz-panel");
    if ($面板.length == 0) return;

    $面板.find("tr.jz-row").removeClass("jz-hit").find(".jz-who").html("");
    var 資料 = 六十甲子資料();
    var 摘要 = '<div class="jz-mine-title">命盤四柱</div><div class="jz-mine-grid">';

    for (var i = 0; i < 4; i++) {
        var d = null;
        for (var k = 0; k < 資料.length; k++) if (資料[k].干支 == 柱[i]) { d = 資料[k]; break; }
        var $行 = $面板.find('tr.jz-row[data-gz="' + 柱[i] + '"]');
        $行.addClass("jz-hit").find(".jz-who").append('<em>' + 六十甲子四柱名[i] + '</em>');

        摘要 += '<div class="jz-mine-card' + (i == 2 ? ' jz-day' : '') + '"><div class="jz-mine-pos">' + 六十甲子四柱名[i] + '柱</div>' +
            '<div class="jz-mine-gz">' + 六十甲子字(d.干) + 六十甲子字(d.支) + '</div>' +
            '<div class="jz-mine-gua">' + 六十甲子卦HTML(d.卦) + '</div><div class="jz-mine-note">' + d.備註 + '</div>' +
            '<div class="jz-mine-am">' + 六十甲子暗合HTML(d.暗合, d.干, d.支) + '</div></div>';
    }
    摘要 += '</div>';
    $("#jz-命盤").html(摘要).show();
}  // end function 更新六十甲子


// 篩選
$(document).on("click", ".jz-filter", function () {
    var f = $(this).attr("data-f");
    var $面板 = $("#jz-panel");
    $面板.find(".jz-filter").removeClass("jz-on");
    $(this).addClass("jz-on");

    var $列 = $面板.find("tr.jz-row");
    $列.show();
    if (f == "am") $列.filter('[data-am="0"]').hide();
    if (f == "bq") $列.filter('[data-bq="0"]').hide();
    if (f == "mine") $列.not(".jz-hit").hide();
    // 旬標題：該旬沒有任何列顯示時一併隱藏
    $面板.find("tr.jz-xun").each(function () {
        var 有 = $(this).nextUntil("tr.jz-xun").filter(function () { return $(this).css("display") != "none"; }).length > 0;
        $(this).toggle(有);
    });
});
