import { expect, test } from '@playwright/test';

test('没有主题时可在日志添加任务，取消与写入失败保留任务草稿，重试后自动选中', { tag: '@pr' }, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem('learning-assistant:skill-tree', JSON.stringify({ version: 1, completedIds: [], topics: [] }));
  });
  await page.goto('/#today');
  const links = page.getByRole('region', { name: '关联任务', exact: true });
  await links.getByRole('button', { name: '选择任务' }).click();
  await links.getByRole('button', { name: '添加任务' }).click();
  const form = links.getByRole('form', { name: '新建关联任务' });
  await form.getByLabel('任务名称').fill('验证地形拼接');
  await form.getByLabel('任务说明').fill('检查边界');
  const topic = form.getByRole('combobox', { name: '所属主题' });
  const create = form.getByRole('button', { name: '新建主题' });
  await topic.fill('地图绘制');
  await create.click();
  const dialog = page.getByRole('dialog', { name: '添加主题' });
  await expect(dialog.getByLabel('主题名称')).toHaveValue('地图绘制');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(create).toBeFocused();
  await expect(topic).toHaveValue('');
  await expect(form.getByLabel('任务说明')).toHaveValue('检查边界');
  await create.click();
  await dialog.getByLabel('主题名称').fill('地图绘制');
  await dialog.getByRole('combobox', { name: '领域' }).fill('Godot');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'learning-assistant:skill-tree') {
        Storage.prototype.setItem = write;
        throw new Error('模拟存储写入失败');
      }
      write.call(this, key, value);
    };
  });
  const save = dialog.getByRole('button', { name: '保存主题' });
  await save.click();
  await expect(dialog.getByRole('alert')).toHaveText('保存参考路径失败，请重试。');
  await expect(dialog.getByLabel('主题名称')).toHaveValue('地图绘制');
  await save.click();
  await expect(topic).toHaveValue('地图绘制');
  await expect(form.getByLabel('任务名称')).toHaveValue('验证地形拼接');
  await expect(page).toHaveURL(/#today$/);
  await form.getByRole('button', { name: '保存任务并关联' }).click();
  await links.getByRole('link', { name: '验证地形拼接' }).click();
  await expect(page.getByRole('article', { name: '地图绘制' })).toContainText('检查边界');
});

test('在安排中保存主题不会误提交外层表单，保留任务、备注和勾选项', { tag: '@pr' }, async ({ page }) => {
  await page.goto('/?workspace=knowledge-demo#study-plan');
  const morning = page.getByRole('region', { name: '上午' });
  await morning.getByRole('button', { name: '添加安排' }).click();
  const form = morning.getByRole('form', { name: '添加学习安排' });
  await form.getByRole('button', { name: '新建', exact: true }).click();
  await form.getByLabel('任务名称').fill('分析角色状态切换');
  await form.getByLabel('备注（可选）').fill('先看示例');
  await form.getByLabel('关联当日日志').check();
  const topic = form.getByRole('combobox', { name: '所属主题' });
  await topic.fill('预制体与场景复用');
  await form.getByRole('option', { name: '预制体与场景复用' }).click();
  await form.getByRole('button', { name: '新建主题' }).click();
  const dialog = page.getByRole('dialog', { name: '添加主题' });
  await dialog.getByLabel('主题名称').fill('角色状态机');
  await dialog.getByLabel('主题名称').press('Control+s');
  await expect(topic).toHaveValue('角色状态机');
  await expect(form.getByLabel('任务名称')).toHaveValue('分析角色状态切换');
  await expect(form.getByLabel('备注（可选）')).toHaveValue('先看示例');
  await expect(form.getByLabel('关联当日日志')).toBeChecked();
  await form.getByRole('button', { name: '取消' }).click();
  await expect(form).toBeHidden();
  await page.reload();
  await expect(morning.getByText('分析角色状态切换')).toHaveCount(0);
  await morning.getByRole('button', { name: '添加安排' }).click();
  await form.getByRole('button', { name: '新建', exact: true }).click();
  await topic.fill('角色状态机');
  await expect(form.getByRole('option', { name: '角色状态机' })).toHaveCount(1);
});
