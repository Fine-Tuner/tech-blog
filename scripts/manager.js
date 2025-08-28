#!/usr/bin/env node

import { writeFileSync, existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";
import chalk from "chalk";
import inquirer from "inquirer";
import boxen from "boxen";
import gradient from "gradient-string";
import figlet from "figlet";
import ora from "ora";
import Table from "cli-table3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 파일명을 sanitize하는 함수
const sanitizeFileName = (fileName) => {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s-]/g, "") // 특수문자 제거 (한글, 영문, 숫자, 공백, 하이픈만 허용)
    .replace(/\s+/g, "-") // 공백을 하이픈으로 변경
    .replace(/-+/g, "-") // 연속된 하이픈을 하나로 변경
    .replace(/^-+|-+$/g, ""); // 시작과 끝의 하이픈 제거
};

// 오늘 날짜를 YYYY-MM-DD 형식으로 반환
const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// 태그를 배열로 파싱하는 함수
const parseTags = (tagsInput) => {
  return tagsInput
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0)
    .map((tag) => `"${tag}"`);
};

// 마크다운 파일 생성 함수
const createMarkdownFile = (category, fileName, title, description, tags) => {
  const pubDate = getTodayDate();
  const sanitizedFileName = sanitizeFileName(fileName);

  // 파일 경로 설정
  const basePath = join(__dirname, "..", "src", "pages", category, "posts");
  const filePath = join(basePath, `${sanitizedFileName}.md`);

  // 디렉토리가 없으면 생성
  if (!existsSync(basePath)) {
    mkdirSync(basePath, { recursive: true });
  }

  // frontmatter 생성
  const frontmatter = `---
layout: ../../../layouts/MarkdownPostLayout.astro
pubDate: ${pubDate}
title: "${title}"
description: "${description}"
tags: [${tags.join(", ")}]
---

`;

  // 파일 생성
  writeFileSync(filePath, frontmatter, "utf8");

  return filePath;
};

// 메인 함수
const main = async () => {
  // 1. 제목 ASCII 아트로 표시
  const title = figlet.textSync("Markdown Creator", {
    font: "Small",
    horizontalLayout: "default",
    verticalLayout: "default",
  });

  console.clear();
  console.log(gradient.rainbow(title));

  const welcomeBox = boxen(
    chalk.white.bold("🚀 마크다운 파일 생성기\n\n") +
      chalk.gray("블로그 포스트를 위한 마크다운 파일을 쉽게 생성하세요!"),
    {
      padding: 1,
      margin: 1,
      borderStyle: "round",
      borderColor: "cyan",
    },
  );

  console.log(welcomeBox);

  try {
    // 1. 카테고리 선택 (inquirer 사용)
    const { category } = await inquirer.prompt([
      {
        type: "list",
        name: "category",
        message: chalk.bgCyan.bold("📁 카테고리를 선택하세요:"),
        choices: [
          { name: "📝 Note", value: "note" },
          { name: "📖 Library", value: "library" },
          { name: "📚 Learn", value: "learn" },
          { name: "🔧 Tool", value: "tool" },
        ],
        pageSize: 4,
      },
    ]);

    console.log(chalk.green(`✅ 선택된 카테고리: ${chalk.bold(category)}`));

    // 2. 파일 정보 입력받기
    const fileInfo = await inquirer.prompt([
      {
        type: "input",
        name: "fileName",
        message: chalk.green.bold("📄 파일명 (확장자 제외):"),
        validate: (input) => {
          if (!input.trim()) {
            return chalk.red("파일명은 필수입니다.");
          }
          return true;
        },
      },
      {
        type: "input",
        name: "title",
        message: chalk.blue.bold("📝 제목:"),
        validate: (input) => {
          if (!input.trim()) {
            return chalk.red("제목은 필수입니다.");
          }
          return true;
        },
      },
      {
        type: "input",
        name: "description",
        message: chalk.blueBright.bold("📋 설명:"),
        validate: (input) => {
          if (!input.trim()) {
            return chalk.red("설명은 필수입니다.");
          }
          return true;
        },
      },
      {
        type: "checkbox",
        name: "tags",
        message: chalk.cyan.bold("🏷️ 태그를 선택하세요"),
        choices: [
          // 개발 관련
          { name: "⚡ JavaScript", value: "JavaScript" },
          { name: "⚛️ React", value: "React" },
          { name: "🌐 HTML", value: "HTML" },
          { name: "🎨 CSS", value: "CSS" },
          { name: "📱 Frontend", value: "Frontend" },
          { name: "⚙️ Backend", value: "Backend" },

          // 경험/후기
          { name: "📝 후기", value: "후기" },
          { name: "🚀 프로젝트", value: "프로젝트" },
          { name: "💭 회고", value: "회고" },
          { name: "🎯 목표", value: "목표" },

          // 기타
          { name: "📊 성능", value: "성능" },
          { name: "🔐 보안", value: "보안" },
          { name: "🏗️ 아키텍처", value: "아키텍처" },
          { name: "📈 최적화", value: "최적화" },
        ],
        pageSize: 10,
        validate: (choices) => {
          if (choices.length === 0) {
            return chalk.red("최소 1개 이상의 태그를 선택해주세요.");
          }
          return true;
        },
      },
      {
        type: "input",
        name: "customTags",
        message: chalk.yellow.bold("🎨 추가 태그 (쉼표로 구분, 선택사항):"),
        when: (answers) => answers.tags.length > 0,
      },
    ]);

    // 선택된 태그와 추가 태그 합치기
    let allTags = [...fileInfo.tags];
    if (fileInfo.customTags && fileInfo.customTags.trim()) {
      const customTagsArray = fileInfo.customTags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag);
      allTags = [...allTags, ...customTagsArray];
    }
    const tags = parseTags(allTags.join(", "));

    // 3. 입력 정보 확인 테이블
    const table = new Table({
      head: [chalk.cyan.bold("항목"), chalk.cyan.bold("내용")],
      colWidths: [15, 50],
      style: {
        head: [],
        border: ["cyan"],
      },
    });

    table.push(
      ["📁 카테고리", chalk.yellow(category)],
      ["📄 파일명", chalk.yellow(fileInfo.fileName)],
      ["📝 제목", chalk.yellow(fileInfo.title)],
      ["📋 설명", chalk.yellow(fileInfo.description)],
      ["🏷️ 태그", chalk.yellow(tags.join(", "))],
      ["📅 발행일", chalk.yellow(getTodayDate())],
    );

    console.log("\n" + table.toString());

    // 4. 최종 확인
    const { confirm } = await inquirer.prompt([
      {
        type: "confirm",
        name: "confirm",
        message: chalk.red.bold("위 정보로 파일을 생성하시겠습니까?"),
        default: true,
      },
    ]);

    if (!confirm) {
      console.log(chalk.yellow("📋 파일 생성이 취소되었습니다."));
      return;
    }

    // 5. 파일 생성 스피너
    const spinner = ora({
      text: chalk.cyan("파일을 생성중입니다..."),
      spinner: "dots",
    }).start();

    // 약간의 딜레이 (시각적 효과)
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const filePath = createMarkdownFile(
      category,
      fileInfo.fileName,
      fileInfo.title,
      fileInfo.description,
      tags,
    );

    spinner.succeed(chalk.green.bold("파일이 성공적으로 생성되었습니다!"));

    // 6. 결과 출력
    const successBox = boxen(
      chalk.green.bold("🎉 생성 완료!\n\n") +
        chalk.white(`📄 파일 경로: ${chalk.yellow(filePath)}\n`) +
        chalk.white(`📅 발행 날짜: ${chalk.yellow(getTodayDate())}\n`) +
        chalk.white(`📁 카테고리: ${chalk.yellow(category)}\n`) +
        chalk.white(`🏷️ 태그: ${chalk.yellow(tags.join(", "))}`),
      {
        padding: 1,
        margin: 1,
        borderStyle: "double",
        borderColor: "green",
      },
    );

    console.log("\n" + successBox);

    // 7. 파일 자동 열기 확인
    const { shouldOpen } = await inquirer.prompt([
      {
        type: "confirm",
        name: "shouldOpen",
        message: chalk.blue.bold("📂 생성된 파일을 바로 열까요?"),
        default: true,
      },
    ]);

    if (shouldOpen) {
      try {
        const openSpinner = ora({
          text: chalk.cyan("파일을 여는 중..."),
          spinner: "dots",
        }).start();

        // Cursor에서 파일 열기
        const cursorProcess = spawn("cursor", [filePath], {
          stdio: "ignore",
          detached: true,
        });

        cursorProcess.unref();

        openSpinner.succeed(
          chalk.green.bold("파일이 Cursor에서 열렸습니다! 📝"),
        );
      } catch (error) {
        console.error(chalk.red("파일 열기 실패:"), chalk.gray(error.message));
      }
    }
  } catch (error) {
    console.error(
      chalk.red.bold("❌ 오류가 발생했습니다:"),
      chalk.red(error.message),
    );
  }
};

// 스크립트 실행
main();
