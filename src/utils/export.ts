import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Employee, SkillEvaluation } from '@/types';
import { calculateAverageScore, calculateRank, skillCategories } from '@/data/mockData';

// Excel形式でエクスポート
export function exportToExcel(
  employees: Employee[],
  evaluations: SkillEvaluation[],
  filename: string = 'スキルマップ'
) {
  const workbook = XLSX.utils.book_new();

  // サマリーシート
  const summaryData = employees.map(emp => {
    const evaluation = evaluations.find(e => e.employeeId === emp.id);
    if (!evaluation) return null;

    const selfAvg = calculateAverageScore(evaluation, 'self');
    const managerAvg = calculateAverageScore(evaluation, 'manager');
    const overallAvg = (selfAvg + managerAvg) / 2;
    const rank = calculateRank(overallAvg);

    return {
      '氏名': emp.name,
      '役職': emp.position,
      '職種': emp.role,
      '入社年': emp.joinYear,
      '自己評価平均': selfAvg.toFixed(2),
      '管理者評価平均': managerAvg.toFixed(2),
      '総合平均': overallAvg.toFixed(2),
      'ランク': `${rank.level}${rank.subLevel}`,
    };
  }).filter(Boolean);

  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'サマリー');

  // 詳細シート（従業員ごと）
  employees.forEach(emp => {
    const evaluation = evaluations.find(e => e.employeeId === emp.id);
    if (!evaluation) return;

    const detailData: Record<string, string | number>[] = [];

    evaluation.categories.forEach(category => {
      category.subItems.forEach(item => {
        detailData.push({
          'カテゴリ': category.name,
          '項目': item.name,
          '自己評価': item.selfScore,
          '管理者評価': item.managerScore,
          '差': item.managerScore - item.selfScore,
        });
      });
    });

    const detailSheet = XLSX.utils.json_to_sheet(detailData);
    // シート名は31文字以内
    const sheetName = emp.name.substring(0, 31);
    XLSX.utils.book_append_sheet(workbook, detailSheet, sheetName);
  });

  // カテゴリ別集計シート
  const categoryData = skillCategories.map(category => {
    const row: Record<string, string | number> = { 'カテゴリ': category.name };

    employees.forEach(emp => {
      const evaluation = evaluations.find(e => e.employeeId === emp.id);
      if (!evaluation) return;

      const evalCategory = evaluation.categories.find(c => c.id === category.id);
      if (!evalCategory) return;

      const avgSelf = evalCategory.subItems.reduce((sum, item) => sum + item.selfScore, 0) / evalCategory.subItems.length;
      const avgManager = evalCategory.subItems.reduce((sum, item) => sum + item.managerScore, 0) / evalCategory.subItems.length;

      row[`${emp.name}_自己`] = avgSelf.toFixed(1);
      row[`${emp.name}_管理者`] = avgManager.toFixed(1);
    });

    return row;
  });

  const categorySheet = XLSX.utils.json_to_sheet(categoryData);
  XLSX.utils.book_append_sheet(workbook, categorySheet, 'カテゴリ別');

  // ファイル保存
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const date = new Date().toISOString().split('T')[0];
  saveAs(data, `${filename}_${date}.xlsx`);
}

// 個人レポートをExcelでエクスポート
export function exportPersonalReport(
  employee: Employee,
  evaluation: SkillEvaluation,
  filename?: string
) {
  const workbook = XLSX.utils.book_new();

  // 基本情報
  const selfAvg = calculateAverageScore(evaluation, 'self');
  const managerAvg = calculateAverageScore(evaluation, 'manager');
  const overallAvg = (selfAvg + managerAvg) / 2;
  const rank = calculateRank(overallAvg);

  const infoData = [
    { '項目': '氏名', '値': employee.name },
    { '項目': '役職', '値': employee.position },
    { '項目': '職種', '値': employee.role },
    { '項目': '入社年', '値': employee.joinYear },
    { '項目': '年齢', '値': employee.age },
    { '項目': '自己評価平均', '値': selfAvg.toFixed(2) },
    { '項目': '管理者評価平均', '値': managerAvg.toFixed(2) },
    { '項目': '総合平均', '値': overallAvg.toFixed(2) },
    { '項目': 'ランク', '値': `${rank.level}${rank.subLevel}` },
    { '項目': '評価日', '値': evaluation.evaluationDate },
  ];

  const infoSheet = XLSX.utils.json_to_sheet(infoData);
  XLSX.utils.book_append_sheet(workbook, infoSheet, '基本情報');

  // 詳細評価
  const detailData: Record<string, string | number>[] = [];

  evaluation.categories.forEach(category => {
    category.subItems.forEach(item => {
      detailData.push({
        'カテゴリ': category.name,
        '項目': item.name,
        '自己評価': item.selfScore,
        '管理者評価': item.managerScore,
        '差': item.managerScore - item.selfScore,
      });
    });
  });

  const detailSheet = XLSX.utils.json_to_sheet(detailData);
  XLSX.utils.book_append_sheet(workbook, detailSheet, '詳細評価');

  // カテゴリ別サマリー
  const categoryData = evaluation.categories.map(category => {
    const avgSelf = category.subItems.reduce((sum, item) => sum + item.selfScore, 0) / category.subItems.length;
    const avgManager = category.subItems.reduce((sum, item) => sum + item.managerScore, 0) / category.subItems.length;

    return {
      'カテゴリ': category.name,
      '自己評価平均': avgSelf.toFixed(2),
      '管理者評価平均': avgManager.toFixed(2),
      '総合平均': ((avgSelf + avgManager) / 2).toFixed(2),
      '差': (avgManager - avgSelf).toFixed(2),
    };
  });

  const categorySheet = XLSX.utils.json_to_sheet(categoryData);
  XLSX.utils.book_append_sheet(workbook, categorySheet, 'カテゴリ別');

  // ファイル保存
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const date = new Date().toISOString().split('T')[0];
  const name = filename || `スキルマップ_${employee.name}`;
  saveAs(data, `${name}_${date}.xlsx`);
}

// CSV形式でエクスポート
export function exportToCSV(
  employees: Employee[],
  evaluations: SkillEvaluation[],
  filename: string = 'スキルマップ'
) {
  const rows: string[][] = [];

  // ヘッダー
  const headers = ['氏名', '役職', 'カテゴリ', '項目', '自己評価', '管理者評価', '差'];
  rows.push(headers);

  // データ
  employees.forEach(emp => {
    const evaluation = evaluations.find(e => e.employeeId === emp.id);
    if (!evaluation) return;

    evaluation.categories.forEach(category => {
      category.subItems.forEach(item => {
        rows.push([
          emp.name,
          emp.position,
          category.name,
          item.name,
          item.selfScore.toString(),
          item.managerScore.toString(),
          (item.managerScore - item.selfScore).toString(),
        ]);
      });
    });
  });

  // CSVに変換
  const csvContent = rows.map(row =>
    row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
  ).join('\n');

  // BOMを追加（Excel対応）
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8' });
  const date = new Date().toISOString().split('T')[0];
  saveAs(blob, `${filename}_${date}.csv`);
}
