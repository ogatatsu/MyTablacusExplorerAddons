const Addon_Id = "yet-another-openinstead";
const Default = "ToolBar2Left";
let item = GetAddonElement(Addon_Id);
if (!item.getAttribute("Set")) {
	item.setAttribute("Menu", "Tools");
	item.setAttribute("MenuPos", -1);
	item.setAttribute("KeyOn", "All");
	item.setAttribute("MouseOn", "List");
}
if (window.Addon == 1) {
	Addons.YetAnotherOpenInstead = {
		RealFolders: item.getAttribute("RealFolders"),
		SpecialFolders: item.getAttribute("SpecialFolders"),
		TakeOver: item.getAttribute("TakeOver"),

		State: async function (bDisabled) {
			const op = bDisabled ? "0.4" : "";
			let el = document.getElementById("ImgYetAnotherOpenInstead_$");
			if (el) {
				el.style.opacity = op;
			} else {
				const cTC = await te.Ctrls(CTRL_TC, false, window.chrome);
				for (let i = cTC.length; i-- > 0;) {
					el = document.getElementById("ImgYetAnotherOpenInstead_" + await cTC[i].Id);
					if (el) {
						el.style.opacity = op;
					}
				}
			}
		},

		Worker: async function (Retry) {
			if (await Sync.YetAnotherOpenInstead.Disabled) {
				return;
			}
			const sw = await sha.Windows();
			for (let i = await sw.Count; i-- > 0;) {
				let exp = await sw.item(i);
				if (exp) {
					let r = await Promise.all([exp.Visible, exp.Busy, exp.Document]);
					if (r[0] && !r[1]) {
						let doc = await r[2];
						if (doc) {
							try {
								let path = await api.GetDisplayNameOf(doc, SHGDN_FORPARSING);
								let url = doc;
								if (!path && /\\explorer\.exe$/i.test(await exp.FullName)) {
									path = await api.PathCreateFromUrl(await exp.LocationURL);
									url = path;
								}
								if (path && Addons.YetAnotherOpenInstead[/^.?:\\|^\\\\/.test(path) ? "RealFolders" : "SpecialFolders"]) {
									const pid = await api.ILCreateFromPath(url);
									if (!await RunEvent3("UseExplorer", pid)) {
										exp.Visible = false;
										let FV = await (await GetFolderView()).Navigate((await pid.ExtendedProperty("linktarget")) || url, SBSP_NEWBROWSER);
										if (Addons.YetAnotherOpenInstead.TakeOver) {
											r = await Promise.all([doc.CurrentViewMode, doc.IconSize, doc.SortColumns, doc.GroupBy, doc.FocusedItem]);
											FV.CurrentViewMode = r[0];
											if (r[1]) {
												FV.IconSize = r[1];
											}
											if (r[2]) {
												FV.SortColumns = r[2];
											}
											if (r[3]) {
												FV.GroupBy = r[3];
											}
										}
										FV.SelectItem(r[4], SVSI_FOCUSED | SVSI_ENSUREVISIBLE | SVSI_DESELECTOTHERS | SVSI_SELECTIONMARK | SVSI_SELECT);
										exp.Quit();
										RestoreFromTray();
										api.SetForegroundWindow(ui_.hwnd);
										Retry = false;
									}
								}
							} catch (e) { }
						}
					}
				}
			}
			if (Retry) {
				setTimeout(Addons.YetAnotherOpenInstead.Worker, 500);
			}
		}
	};

	AddEvent("Layout", async function () {
		Addons.YetAnotherOpenInstead.sName = item.getAttribute("ButtonText") || item.getAttribute("MenuName") || await GetAddonInfo(Addon_Id).Name;
		SetAddon(Addon_Id, Default, ['<span id="ImgYetAnotherOpenInstead_$" class="button" onclick="SyncExec(Sync.YetAnotherOpenInstead.Exec, this)" onmouseover="MouseOver(this)" onmouseout="MouseOut()" title="', EncodeSC(Addons.YetAnotherOpenInstead.sName), '">', EncodeSC(Addons.YetAnotherOpenInstead.sName), '</span>']);
		delete item;
	});

	AddEvent("PanelCreated", async function (Ctrl, Id) {
		Addons.YetAnotherOpenInstead.State(await Sync.YetAnotherOpenInstead.Disabled);
	});

	AddEvent("WindowRegistered", function () {
		setTimeout(Addons.YetAnotherOpenInstead.Worker, 500, true);
	});

	$.importScript("addons\\" + Addon_Id + "\\sync.js");
} else {
	SetTabContents(0, "", await ReadTextFile("addons\\" + Addon_Id + "\\options.html"));
}
