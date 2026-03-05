const Addon_Id = "closeunlockedtabs";

Sync.CloseUnlockedTabs = {
	Exec: function () {
		const cTC = te.Ctrls(CTRL_TC, false);
		for (let j = cTC.length; j-- > 0;) {
			const TC = cTC[j];
			if (TC) {
				TC.LockUpdate();
				try {
					for (let i = TC.Count; i--;) {
						const FV = TC[i];
						if (!GetLock(FV)) {
							FV.Close();
						}
					}
				} catch (e) {
				}
				TC.UnlockUpdate();
			}
		}
	}
};

AddEvent("Finalize", Sync.CloseUnlockedTabs.Exec);

AddEvent(WM_SYSCOMMAND + "!", function (Ctrl, Type, hwnd, msg, wParam, lParam) {
	if (Type == CTRL_TE && (wParam & 0xFFF0) == SC_CLOSE) {
		Sync.CloseUnlockedTabs.Exec();
	}
});
