const Addon_Id = "closeunlockedtabs";
if (window.Addon == 1) {
	$.importScript("addons\\" + Addon_Id + "\\sync.js");
} else {
	EnableInner();
}
