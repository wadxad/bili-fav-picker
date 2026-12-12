const byId = id => document.getElementById(id);
const rules = byId('rules'), enabled = byId('enabled'), file = byId('file');
function report(message, error = false) {
  byId('status').textContent = message;
  byId('status').classList.toggle('error', error);
}
chrome.storage.local.get({enabled:true, rules:''}).then(data => {
  enabled.checked = data.enabled;
  rules.value = data.rules;
});
byId('import').onclick = () => file.click();
file.onchange = async () => {
  if (!file.files.length) return;
  try {
    const text = await file.files[0].text();
    FavPicker.parse(text);
    rules.value = [rules.value.trim(), text.trim()].filter(Boolean).join('\n');
    report('已追加，请检查后保存');
  } catch (error) {
    report(error.message, true);
  } finally {
    file.value = '';
  }
};
byId('save').onclick = async () => {
  try {
    FavPicker.parse(rules.value);
    await chrome.storage.local.set({enabled:enabled.checked, rules:rules.value.trim()});
    report('已保存，下次点击收藏时生效');
  } catch (error) {
    report(error.message, true);
  }
};
