// node tools/publish.mjs  ->  puts the built site (dist/) on the gh-pages branch, which GitHub Pages serves
import {execFileSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';
if(!fs.existsSync('dist/index.html'))throw Error('Run node build.mjs first');
const gitDir=path.resolve('.git'),index=path.join(gitDir,'pages-index');
const git=(...a)=>execFileSync('git',['--git-dir='+gitDir,'--work-tree='+path.resolve('dist'),'-c','core.autocrlf=false',...a],{cwd:'dist',env:{...process.env,GIT_INDEX_FILE:index},encoding:'utf8',maxBuffer:1e8,stdio:['ignore','pipe','inherit']}).trim();
fs.rmSync(index,{force:true});git('add','-A','-f','.');
const tree=git('write-tree');let parent=[];try{parent=['-p',execFileSync('git',['rev-parse','--verify','-q','refs/heads/gh-pages'],{encoding:'utf8'}).trim()]}catch{}
const commit=git('commit-tree',tree,...parent,'-m','Publish site');
git('update-ref','refs/heads/gh-pages',commit);fs.rmSync(index,{force:true});
execFileSync('git',['push','origin','gh-pages'],{stdio:'inherit'});
