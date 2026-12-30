# 学生信息维护说明

## 文件说明

- `data/students.js`：所有 54 位在原列表中展示的成员信息（以后主要修改这一份）。
- `students.html`：学生列表模板。
- `student.html`：个人详情模板。
- `components/students.js` / `components/students.css`：列表及个人详情渲染、样式。
- 原有 54 条个人页面链接会自动跳转到新模板，ID 保持不变。
- 旧版重复页及 bp 页面已改为跳转。新增或移除学生后运行 python3 scripts/sitemap.py。学生数组须保持合法 JSON 格式。

## 新增学生

在 `data/students.js` 数组末尾、最后的 `];` 之前添加一条记录。
注意两条记录之间需要英文逗号。照片放入 `images/team/` 下任意目录，
路径大小写需与实际文件一致。

```js
{
    "id": "new_student",
    "name": "Student Name",
    "category": "master",
    "enrollmentYear": "2026",
    "graduationYear": "",
    "photo": "images/team/Master Students/new_student.jpg",
    "research": "Vegetation Remote Sensing",
    "title": "Master's Candidate · Nanjing Normal University",
    "details": [
        { "label": "Email", "text": "student@example.com" },
        { "label": "Enrollment Year", "valueFrom": "enrollmentYear" },
        { "label": "Hometown", "text": "" },
        { "label": "Research Interests", "text": "Vegetation Remote Sensing" },
        { "label": "Education Background", "text": "2026–Present: M.Sc." },
        { "label": "Publications", "text": "" }
    ],
    "futurePlan": ""
}
```

空白栏目自动隐藏。text 是普通文字，需要换行时用 `\n`。
已有文献中的链接及粗体、斜体等保留在 html 字段。
只有需要显示富文本或者论文链接时才填写 html，例如：

```js
{ "label": "Publications", "html": "Author (2026). Article title. <a href=\"https://doi.org/EXAMPLE\">DOI</a>" }
```

## 分类

| category | 展示名称 |
|---|---|
| phd | Postdocs and PhD Candidates |
| master | Master Students |
| undergrad | Undergraduates |
| visiting | Visiting Students |
| alumni | Alumni |

## 毕业调整

搜索原有成员的 id。将 category 改成 alumni，填写 graduationYear、
修改 title（例如 Master's Degree · Class of 2026），如有需要更新 education 和
futurePlan。非访问学生填写 graduationYear 后也会自动进入 Alumni 类别；
原来的照片无须移动，个人详情链接仍然有效。

如果已有 Future Plan 栏目，请编辑 details 中的对应项，避免重复。
已有成员的入学日期来自原页面，列表卡片展示年份。
个别原页面列表照片和详情照片不同，cardPhoto 字段保留列表照片。
个别原页面的列表姓名拼写与详情不同，cardName 字段保留原列表名称。

## 本地预览

直接打开 students.html 或使用本地静态服务器。个人详情通过
student.html?id=成员ID 访问。需要启用 JavaScript。
