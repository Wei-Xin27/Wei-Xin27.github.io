// ************************** 神煞面板 **************************
// 取代 app/速查表.js 的 神煞速查（同名，載入較晚）。
// 上方：命盤四柱各柱的神煞與該位置的現象；下方：全部神煞速查（起法、含義、四柱現象），可依類別、命中篩選與搜尋。

var 神煞面板四柱名 = ["年", "月", "日", "時"];
var 神煞面板柱義 = ["祖上・早年・外緣", "父母兄弟・事業・青年", "自身・配偶・中年", "子女・晚輩・晚年"];
var 神煞面板類別說明 = {
    "命盤格局": "這類是舊書中的格局名稱（年支配時柱），說法出入較大，僅供參考。",
    "日柱神煞": "這類只看日柱干支（或日柱配月令、時柱），所以只有日柱欄有說明。"
};

function 神煞面板條目(名) {
    var 條目名 = 神煞條目別名[名] || 名;
    for (var i = 0; i < 神煞象義資料.length; i++) if (神煞象義資料[i].名 == 條目名) return 神煞象義資料[i];
    return null;
}

function 神煞面板標籤(名, 吉凶) {
    return '<span class="sh-tag sh-' + 吉凶 + '">' + 名 + '</span>';
}


// ---------------- 正負轉化的記號 ----------------
//   ⇄ 轉化型神煞（本身可正負互轉）  ✦ 化解型神煞（能化凶為吉）
//   ▲ 本盤中凶轉吉（被化解、減輕）  ▼ 本盤中吉轉凶（落空、逢沖）
var 神煞四柱鍵 = ["年柱", "月柱", "日柱", "時柱"];
var 神煞逢沖易破 = ["祿神", "魁罡", "天乙貴人", "文昌", "國印"];
var 神煞解救神 = ["天德", "月德", "月德合", "天赦"];

function 神煞條目名(名) { return 神煞條目別名[名] || 名; }

function 神煞轉化判斷(命盤) {
    var 結果 = [{}, {}, {}, {}];
    var 各柱 = [命盤.神煞.年柱, 命盤.神煞.月柱, 命盤.神煞.日柱, 命盤.神煞.時柱];
    var 支 = [命盤.年支.地支, 命盤.月支.地支, 命盤.日支.地支, 命盤.時支.地支];
    function 加(位, 名, 向, 因) {
        if (!結果[位][名]) 結果[位][名] = {"向": 向, "因": []};
        if (結果[位][名]["因"].indexOf(因) < 0) 結果[位][名]["因"].push(因);
    }
    function 有(位, 條目) {
        for (var i = 0; i < 各柱[位].length; i++) if (神煞條目名(各柱[位][i]) == 條目) return true;
        return false;
    }
    var 解救 = "";
    for (var p = 0; p < 4 && 解救 == ""; p++)
        for (var j = 0; j < 神煞解救神.length; j++) if (有(p, 神煞解救神[j])) { 解救 = 神煞解救神[j]; break; }

    for (var 位 = 0; 位 < 4; 位++) {
        var 落空 = 有(位, "空亡");
        var 合 = false, 沖者 = "";
        for (var q = 0; q < 4; q++) {
            if (q == 位) continue;
            var 序 = 刑沖合會支序(支[位], 支[q]);
            if (刑沖合會六合[序]) 合 = true;
            if ($.inArray(序, 刑沖合會相沖) >= 0 && 沖者 == "") 沖者 = 支[q];
        }
        for (var i = 0; i < 各柱[位].length; i++) {
            var 名 = 各柱[位][i], 條目 = 神煞條目名(名), e = 神煞面板條目(名);
            if (e === null || 條目 == "空亡") continue;
            if (落空 && !合) {
                if (e.吉凶 == "吉") 加(位, 名, "▼", "落空亡，吉神力減");
                if (e.吉凶 == "凶") 加(位, 名, "▲", "落空亡，凶煞力減");
            }
            if (e.吉凶 == "凶") {
                if (解救 != "") 加(位, 名, "▲", "命盤有" + 解救 + "化解");
                else if (有(位, "天乙貴人")) 加(位, 名, "▲", "同柱天乙貴人化解");
            }
            if (沖者 != "" && 神煞逢沖易破.indexOf(條目) >= 0) 加(位, 名, "▼", "逢" + 沖者 + "沖，力量受損");
        }
    }
    return 結果;
}

// 單一神煞名稱 + 記號；判 為該柱的 神煞轉化判斷 結果（可省略）
function 神煞名HTML(名, 判) {
    var 轉 = 神煞轉化[神煞條目名(名)], html = 名;
    if (轉) html += '<sup class="sh-m sh-m-' + 轉.型 + '" title="' + 轉.說明 + '">' + 神煞轉化標記[轉.型] + '</sup>';
    if (判 && 判[名]) html += '<sup class="sh-m sh-m-' + (判[名].向 == "▲" ? "up" : "down") + '" title="' + 判[名].因.join("；") + '">' + 判[名].向 + '</sup>';
    return html;
}

function 神煞名單HTML(名單, 判) {
    var 項 = [];
    for (var i = 0; i < 名單.length; i++) 項.push(神煞名HTML(名單[i], 判));
    return 項.join("<br>");
}

// 命盤四柱的神煞格子：帶記號
function 更新命盤神煞格子(命盤) {
    var 判 = 神煞轉化判斷(命盤);
    for (var p = 0; p < 4; p++) $("#mpxs-" + 神煞四柱鍵[p] + "神煞").html(神煞名單HTML(命盤.神煞[神煞四柱鍵[p]], 判[p]));
    $(".bzb-神煞行 td:first").html('神煞<div class="sh-legend"><span class="sh-m-轉">⇄</span>轉化 <span class="sh-m-解">✦</span>化解<br><span class="sh-m-up">▲</span>轉吉 <span class="sh-m-down">▼</span>轉凶</div>');
}


function 神煞速查() {
    var html = '<div class="sh-panel" id="sh-panel"><div class="sh-main-title">神煞　四柱現象</div>';
    html += '<div class="sh-intro">神煞出現在不同柱位，所主的人事與時期不同：' +
        '年柱＝祖上、早年；月柱＝父母兄弟、事業、青年；日柱＝自身、配偶、中年；時柱＝子女、晚年。' +
        '大運、流年遇到同樣的神煞，應在該運、該年。<br>（吉凶要看喜忌與組合，神煞僅作輔助，說法各派略有出入。⇄ 表示該神煞本身可正負互轉，✦ 表示能化凶為吉；命盤中依實際情況另標 ▲（凶轉吉：被化解、落空而減輕）與 ▼（吉轉凶：落空、逢沖而受損）。標示「非本位」的欄位，是該神煞傳統上只取其他柱，此處的說明僅作參考。）</div>';
    html += '<div id="sh-命盤" class="sh-mine"></div>';
    html += '<div id="sh-運" class="sh-run"></div>';

    html += '<div class="sh-filter-bar"><span>類別：</span>' +
        '<a href="javascript:void(0)" class="sh-filter sh-on" data-f="all">全部</a>';
    for (var k = 0; k < 神煞類別.length; k++) html += '<a href="javascript:void(0)" class="sh-filter" data-f="' + 神煞類別[k] + '">' + 神煞類別[k] + '</a>';
    html += '<a href="javascript:void(0)" class="sh-filter" data-f="mine">命盤命中</a>' +
        '<input type="text" id="sh-search" class="sh-search" placeholder="搜尋神煞">' +
        '<span class="sh-count" id="sh-count"></span></div>';
    html += '<div class="sh-cat-note" id="sh-cat-note"></div>';

    html += '<div id="sh-list">';
    for (var i = 0; i < 神煞象義資料.length; i++) {
        var e = 神煞象義資料[i];
        html += '<details class="sh-item" data-name="' + e.名 + '" data-cat="' + e.類 + '"><summary>' +
            神煞面板標籤(e.名, e.吉凶) + '<span class="sh-cat">' + e.類 + '</span><span class="sh-hitpos"></span>' +
            '<span class="sh-brief">' + e.義.split("；")[0].split("。")[0] + '</span></summary>' +
            '<div class="sh-body"><div class="sh-line"><em>起法</em>' + e.起法 + '</div>' +
            '<div class="sh-line"><em>含義</em>' + e.義 + '</div>' +
            (神煞轉化[e.名] ? '<div class="sh-line sh-line-m"><em>' + 神煞轉化標記[神煞轉化[e.名].型] + (神煞轉化[e.名].型 == "解" ? '化解' : '轉化') + '</em>' + 神煞轉化[e.名].說明 + '</div>' : '') +
            '<div class="sh-pos">';
        for (var p = 0; p < 4; p++) {
            var 文 = (e.位[p] === null) ? "不論此柱" : e.位[p];
            var 非本位 = (e.位[p] === null) || (文.indexOf("非本位") == 0);
            html += '<div class="sh-pos-cell' + (非本位 ? ' sh-na' : '') + '" data-p="' + p + '"><b>' + 神煞面板四柱名[p] + '柱' + (非本位 ? '（非本位）' : '') + '</b>' +
                '<span>' + 文.replace(/^非本位：/, "") + '</span></div>';
        }
        html += '</div></div></details>';
    }
    html += '</div></div>';
    return html;
}  // end function 神煞速查


// 排盤後：標出命盤四柱的神煞，並列出各柱的現象
function 更新神煞速查(命盤) {
    var $面板 = $("#sh-panel");
    if ($面板.length == 0 || !命盤.神煞) return;
    var 各柱 = [命盤.神煞.年柱, 命盤.神煞.月柱, 命盤.神煞.日柱, 命盤.神煞.時柱];
    var 干支 = [命盤.年柱.干支, 命盤.月柱.干支, 命盤.日柱.干支, 命盤.時柱.干支];
    var 命中 = {};   // 條目名 → [柱位]

    var 判 = 神煞轉化判斷(命盤);
    var 摘要 = '<div class="sh-mine-title">命盤四柱的神煞</div>';
    for (var p = 0; p < 4; p++) {
        摘要 += '<div class="sh-mine-col' + (p == 2 ? ' sh-day' : '') + '"><div class="sh-mine-head"><b>' + 神煞面板四柱名[p] + '柱 ' + 干支[p] + '</b><small>' + 神煞面板柱義[p] + '</small></div>';
        if (各柱[p].length == 0) 摘要 += '<div class="sh-mine-none">無</div>';
        for (var i = 0; i < 各柱[p].length; i++) {
            var 名 = 各柱[p][i], e = 神煞面板條目(名);
            if (e === null) continue;
            if (!命中[e.名]) 命中[e.名] = [];
            if (命中[e.名].indexOf(p) < 0) 命中[e.名].push(p);
            var 文 = e.位[p];
            var 注 = "";
            if (判[p][名]) 注 = '<span class="sh-m sh-m-' + (判[p][名].向 == "▲" ? "up" : "down") + '">' + 判[p][名].向 + ' ' + 判[p][名].因.join("；") + '</span>';
            var 本轉 = 神煞轉化[e.名] ? '<sup class="sh-m sh-m-' + 神煞轉化[e.名].型 + '" title="' + 神煞轉化[e.名].說明 + '">' + 神煞轉化標記[神煞轉化[e.名].型] + '</sup>' : '';
            摘要 += '<div class="sh-mine-item">' + 神煞面板標籤(名, e.吉凶) + 本轉 + '<span>' + (文 === null ? e.義.split("。")[0] : 文) + 注 + '</span></div>';
        }
        摘要 += '</div>';
    }
    var 其他 = 命盤.神煞.其他 || [];
    if (其他.length > 0) {
        摘要 += '<div class="sh-mine-col sh-mine-other"><div class="sh-mine-head"><b>命盤整體</b></div>';
        for (var o = 0; o < 其他.length; o++) {
            var eo = 神煞面板條目(其他[o]);
            if (eo === null) continue;
            命中[eo.名] = 命中[eo.名] || [];
            摘要 += '<div class="sh-mine-item">' + 神煞面板標籤(其他[o], eo.吉凶) + '<span>' + eo.義 + '</span></div>';
        }
        摘要 += '</div>';
    }
    $("#sh-命盤").html(摘要).show();

    $面板.find("details.sh-item").each(function () {
        var $項 = $(this), 名 = $項.attr("data-name"), 位 = 命中[名];
        $項.removeClass("sh-hit").find(".sh-pos-cell").removeClass("sh-hit-cell");
        $項.find(".sh-hitpos").html("");
        if (位) {
            var 標 = [];
            $項.addClass("sh-hit");
            for (var i = 0; i < 位.length; i++) {
                $項.find('.sh-pos-cell[data-p="' + 位[i] + '"]').addClass("sh-hit-cell");
                標.push(神煞面板四柱名[位[i]]);
            }
            $項.find(".sh-hitpos").html(標.length ? '<em>' + 標.join("・") + '</em>' : '<em>命盤</em>');
        }
    });
    更新神煞速查運(命盤, false, false);   // 大運、流年要點選後才顯示
    神煞面板套用篩選();
}  // end function 更新神煞速查


// 大運、流年啟動的神煞：大運、流年干支對原局四柱（日干、年支、日支、月支等）所起的神煞
var 神煞面板運語 = {
    "吉": "此期得此星之助，宜把握時機。",
    "中": "此期有變動，吉凶要看是否為喜用神。",
    "凶": "此期易應其凶象，宜提前防範，並看是否被合沖化解。"
};

function 神煞面板運組(標題, 干支, 名單, 色) {
    var html = '<div class="sh-run-group sh-run-' + 色 + '"><div class="sh-mine-head"><b>' + 標題 + '</b><small>' + 干支 + '</small></div>';
    var 有 = 0;
    for (var i = 0; i < 名單.length; i++) {
        var e = 神煞面板條目(名單[i]);
        if (e === null) continue;
        有++;
        html += '<div class="sh-mine-item">' + 神煞面板標籤(名單[i], e.吉凶) + '<span>' + e.義.split("。")[0] + '。' + 神煞面板運語[e.吉凶] + '</span></div>';
    }
    if (有 == 0) html += '<div class="sh-mine-none">無神煞</div>';
    return html + '</div>';
}

function 神煞面板空組(標題, 提示, 色) {
    return '<div class="sh-run-group sh-run-' + 色 + '"><div class="sh-mine-head"><b>' + 標題 + '</b></div><div class="sh-mine-none">' + 提示 + '</div></div>';
}

function 更新神煞速查運(命盤, 選擇大運, 選擇流年) {
    if ($("#sh-運").length == 0) return;
    var 有效 = function (干支) { return 干支 && 神煞規則天干.indexOf(String(干支).charAt(0)) >= 0 && 神煞規則地支.indexOf(String(干支).charAt(1)) >= 0; };
    var 大運 = null, 流年 = null;
    if (選擇大運) 大運 = String(命盤.大運[命盤.運行.大運數].干支);
    if (選擇大運 && 選擇流年 && 命盤.運行.大運流年數 !== "") 流年 = String(命盤.大運[命盤.運行.大運數].流年[命盤.運行.大運流年數].干支);

    var html = '<div class="sh-mine-title">大運、流年啟動的神煞</div>';
    if (大運 === null) html += 神煞面板空組("大運啟動", "點選大運後顯示", "大運");
    else if (!有效(大運)) html += 神煞面板空組("大運啟動", "尚未起運，沒有大運干支", "大運");
    else html += 神煞面板運組("大運啟動", 大運 + "大運", 流運神煞(命盤, 大運, "大運"), "大運");

    if (流年 === null) html += 神煞面板空組("流年啟動", (大運 === null || !有效(大運)) ? "選擇大運後，點選流年顯示" : "點選流年後顯示", "流年");
    else html += 神煞面板運組("流年啟動", 流年 + "流年", 流運神煞(命盤, 流年, "流年"), "流年");
    $("#sh-運").html(html).show();
}  // end function 更新神煞速查運


function 神煞面板套用篩選() {
    var $面板 = $("#sh-panel");
    var f = $面板.find(".sh-filter.sh-on").attr("data-f") || "all";
    var 關鍵字 = $.trim($("#sh-search").val() || "");
    var 顯示 = 0;
    $面板.find("details.sh-item").each(function () {
        var $項 = $(this), 名 = $項.attr("data-name");
        var 符合 = (f == "all") || (f == "mine" ? $項.hasClass("sh-hit") : $項.attr("data-cat") == f);
        if (符合 && 關鍵字 != "") 符合 = (名.indexOf(關鍵字) >= 0) || ($項.text().indexOf(關鍵字) >= 0);
        $項.toggle(符合);
        if (符合) 顯示++;
    });
    $("#sh-count").text(顯示 + " 項");
    $("#sh-cat-note").text(神煞面板類別說明[f] || "");
}


$(document).on("click", ".sh-filter", function () {
    $("#sh-panel").find(".sh-filter").removeClass("sh-on");
    $(this).addClass("sh-on");
    神煞面板套用篩選();
});
$(document).on("input keyup", "#sh-search", 神煞面板套用篩選);
$(document).on("shown.bs.collapse", "#app-神煞速查", 神煞面板套用篩選);
