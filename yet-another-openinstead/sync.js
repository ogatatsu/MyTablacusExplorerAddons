const Addon_Id = "yet-another-openinstead";
const item = GetAddonElement(Addon_Id);

Sync.YetAnotherOpenInstead = {
	strName: item.getAttribute("MenuName") || GetAddonInfo(Addon_Id).Name,
	nPos: GetNum(item.getAttribute("MenuPos")),
	Disabled: !!GetNum(item.getAttribute("Disabled")),

	Exec: function (Ctrl, pt) {
		Sync.YetAnotherOpenInstead.Disabled = !Sync.YetAnotherOpenInstead.Disabled;
		item.setAttribute("Disabled", Sync.YetAnotherOpenInstead.Disabled ? "1" : "0");
		RunEvent1("ConfigChanged", "Addons");
		InvokeUI("Addons.YetAnotherOpenInstead.State", Sync.YetAnotherOpenInstead.Disabled);
	},
};

//Menu
if (GetNum(item.getAttribute("MenuExec"))) {
	AddEvent(item.getAttribute("Menu"), function (Ctrl, hMenu, nPos) {
		api.InsertMenu(hMenu, Sync.YetAnotherOpenInstead.nPos, MF_BYPOSITION | (Sync.YetAnotherOpenInstead.Disabled ? 0 : MF_CHECKED), ++nPos, Sync.YetAnotherOpenInstead.strName);
		ExtraMenuCommand[nPos] = Sync.YetAnotherOpenInstead.Exec;
		return nPos;
	});
}
//Key
if (GetNum(item.getAttribute("KeyExec"))) {
	SetKeyExec(item.getAttribute("KeyOn"), item.getAttribute("Key"), Sync.YetAnotherOpenInstead.Exec, "Func");
}
//Mouse
if (GetNum(item.getAttribute("MouseExec"))) {
	SetGestureExec(item.getAttribute("MouseOn"), item.getAttribute("Mouse"), Sync.YetAnotherOpenInstead.Exec, "Func");
}
AddTypeEx("Add-ons", "Yet Another Open Instead", Sync.YetAnotherOpenInstead.Exec);
