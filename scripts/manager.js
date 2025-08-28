#!/usr/bin/env node

import { createInterface } from "readline";
import { writeFileSync, existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

// 프롬프트 함수
const prompt = (question) => {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
};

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
  console.log("🚀 마크다운 파일 생성기");
  console.log("=".repeat(40));

  try {
    // 1. 카테고리 선택
    console.log("\n📁 카테고리를 선택하세요:");
    console.log("1) learn");
    console.log("2) library");
    console.log("3) note");
    console.log("4) tool");

    const categoryChoice = await prompt("\n선택 (숫자 또는 이름): ");

    const categories = ["learn", "library", "note", "tool"];
    let selectedCategory;

    // 숫자로 입력한 경우
    const categoryIndex = parseInt(categoryChoice) - 1;
    if (
      !isNaN(categoryIndex) &&
      categoryIndex >= 0 &&
      categoryIndex < categories.length
    ) {
      selectedCategory = categories[categoryIndex];
    }
    // 카테고리 이름으로 입력한 경우
    else if (categories.includes(categoryChoice.toLowerCase().trim())) {
      selectedCategory = categoryChoice.toLowerCase().trim();
    }
    // 잘못된 입력인 경우
    else {
      console.log(
        "❌ 잘못된 선택입니다. 1-4 사이의 숫자 또는 카테고리 이름(learn/library/note/tool)을 입력해주세요.",
      );
      rl.close();
      return;
    }
    console.log(`✅ 선택된 카테고리: ${selectedCategory}`);

    // 2. 파일 정보 입력받기
    console.log("\n📝 파일 정보를 입력하세요:");

    const fileName = await prompt("파일명 (확장자 제외): ");
    if (!fileName.trim()) {
      console.log("❌ 파일명은 필수입니다.");
      rl.close();
      return;
    }

    const title = await prompt("제목: ");
    if (!title.trim()) {
      console.log("❌ 제목은 필수입니다.");
      rl.close();
      return;
    }

    const description = await prompt("설명: ");
    if (!description.trim()) {
      console.log("❌ 설명은 필수입니다.");
      rl.close();
      return;
    }

    const tagsInput = await prompt("태그 (쉼표로 구분): ");
    if (!tagsInput.trim()) {
      console.log("❌ 태그는 필수입니다.");
      rl.close();
      return;
    }

    const tags = parseTags(tagsInput);

    // 3. 파일 생성
    console.log("\n⚙️ 파일을 생성중입니다...");

    const filePath = createMarkdownFile(
      selectedCategory,
      fileName,
      title,
      description,
      tags,
    );

    console.log("\n🎉 마크다운 파일이 성공적으로 생성되었습니다!");
    console.log(`📄 파일 경로: ${filePath}`);
    console.log(`📅 발행 날짜: ${getTodayDate()}`);
    console.log(`📁 카테고리: ${selectedCategory}`);
    console.log(`🏷️ 태그: ${tags.join(", ")}`);
  } catch (error) {
    console.error("❌ 오류가 발생했습니다:", error.message);
  } finally {
    rl.close();
  }
};

// 스크립트 실행
main();
