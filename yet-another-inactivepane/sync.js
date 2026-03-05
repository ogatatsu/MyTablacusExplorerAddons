const Addon_Id = "yet-another-inactivepane";
const item = GetAddonElement(Addon_Id);

Sync.YetAnotherInactivePane = {
	TextColor: GetWinColor(item.getAttribute("TextColor") || "#444444"),
	Color: GetWinColor(item.getAttribute("Color") || "#aaaaaa"),
	DarkTextColor: GetWinColor(item.getAttribute("DarkTextColor") || "#aaaaaa"),
	DarkColor: GetWinColor(item.getAttribute("DarkColor") || "#444444"),

	Arrange: function (Ctrl, rc, Type, Id, FV) {
		if (Type == null) {
			FV = GetFolderView(Ctrl);
		}
		if (FV) {
			const hwnd = FV.hwndList;
			if (hwnd) {
				if (Sync.YetAnotherInactivePane.IsActive(FV)) {
					return Sync.YetAnotherInactivePane.Active(FV, hwnd);
				}
				const bDark = Sync.YetAnotherInactivePane.IsDark();
				Sync.YetAnotherInactivePane.SetBKColor(FV, hwnd, bDark ? Sync.YetAnotherInactivePane.DarkColor : Sync.YetAnotherInactivePane.Color, bDark ? Sync.YetAnotherInactivePane.DarkTextColor : Sync.YetAnotherInactivePane.TextColor);
				Sync.YetAnotherInactivePane.SetCut(hwnd, true);
				api.InvalidateRect(hwnd, null, true);
			}
		}
	},

	SetBKColor: function (FV, hwnd, color, text) {
		api.SendMessage(hwnd, LVM_SETTEXTCOLOR, 0, text);
		api.SendMessage(hwnd, LVM_SETBKCOLOR, 0, color);
		api.SendMessage(hwnd, LVM_SETTEXTBKCOLOR, 0, color);
		api.SendMessage(hwnd, LVM_SETSELECTEDCOLUMN, -1, 0);
		hwnd = FV.TreeView.hwndTree;
		if (hwnd) {
			api.SendMessage(hwnd, TVM_SETTEXTCOLOR, 0, text);
			api.SendMessage(hwnd, TVM_SETBKCOLOR, 0, color);
		}
		if (FV.Type == CTRL_EB) {
			hwnd = FindChildByClass(FV.hwnd, WC_TREEVIEW);
			if (hwnd) {
				api.SendMessage(hwnd, TVM_SETTEXTCOLOR, 0, text);
				api.SendMessage(hwnd, TVM_SETBKCOLOR, 0, color);
			}
		}
	},

	SetCut: function (hwnd, bCut) {
		const lvi = api.Memory("LVITEM");
		lvi.stateMask = LVIS_CUT;
		lvi.state = bCut ? LVIS_CUT : 0;
		api.SendMessage(hwnd, LVM_SETITEMSTATE, -1, lvi);
	},

	Active: function (FV, hwnd) {
		if (hwnd) {
			Sync.YetAnotherInactivePane.SetBKColor(FV, hwnd, GetSysColor(COLOR_WINDOW), GetSysColor(COLOR_WINDOWTEXT));
			Sync.YetAnotherInactivePane.SetCut(hwnd, false);
			api.InvalidateRect(hwnd, null, true);
		}
	},

	IsActive: function (Ctrl) {
		return Ctrl.Parent.Id == te.Ctrl(CTRL_TC).Id;
	},

	IsDark: function () {
		const cl = MainWindow.GetSysColor(COLOR_WINDOW);
		return (cl & 0xff) * 299 + (cl & 0xff00) * 2.29296875 + (cl & 0xff0000) * 0.001739501953125 < 127500;
	}
};

AddEvent("Arrange", Sync.YetAnotherInactivePane.Arrange);

AddEvent("VisibleChanged", function (Ctrl, Visible, Type, Id) {
	if (Visible && (Type || Ctrl.Type) == CTRL_TC) {
		Sync.YetAnotherInactivePane.Arrange(Ctrl, null, Type, Id, Ctrl.Selected);
	}
});

AddEvent("ChangeView2", function (Ctrl) {
	if (Ctrl.Type <= CTRL_EB && !Sync.YetAnotherInactivePane.IsActive(Ctrl)) {
		const hwnd = Ctrl.hwndList;
		if (hwnd) {
			Sync.YetAnotherInactivePane.SetCut(hwnd, true);
			api.InvalidateRect(hwnd, null, true);
		}
	}
});

AddEventId("AddonDisabledEx", Addon_Id, function () {
	const cTC = te.Ctrls(CTRL_TC, false);
	for (let i = cTC.length; i-- > 0;) {
		const TC = cTC[i];
		if (TC) {
			Sync.YetAnotherInactivePane.Active(TC.Selected, TC.Selected.hwndList);
		}
	}
});

AddEvent("Load", function () {
	const cTC = te.Ctrls(CTRL_TC, true);
	for (let i = cTC.length; i-- > 0;) {
		const TC = cTC[i];
		if (TC) {
			Sync.YetAnotherInactivePane.Arrange(TC.Selected);
		}
	}
});
