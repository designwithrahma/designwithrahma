import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
const root=new URL('./',import.meta.url);
const config=JSON.parse(await readFile(new URL('config.json',root),'utf8'));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('No GITHUB_TOKEN: skipping live data fetch.');process.exit(0);}
async function gql(query,variables){
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'designwithrahma-profile'},body:JSON.stringify({query,variables}),signal:AbortSignal.timeout(30000)});
 if(!response.ok) throw Error('GitHub API returned '+response.status);
 const result=await response.json();
 if(result.errors?.length) throw Error(result.errors.map(e=>e.message).join('; '));
 return result.data;
}
const main=await gql(`query($login:String!){user(login:$login){
 login followers{totalCount}
 contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}
 }}`,{login:config.username});
if(!main.user)throw Error('Profile not found');
const u=main.user, c=u.contributionsCollection;
let cursor=null,stars=0,repos=0,languages={};
do {
 const data=await gql(`query($login:String!,$after:String){user(login:$login){repositories(first:50,after:$after,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){totalCount pageInfo{hasNextPage endCursor} nodes{stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`,{login:config.username,after:cursor});
 const page=data.user.repositories; repos=page.totalCount;
 for(const repo of page.nodes){stars+=repo.stargazerCount;for(const l of repo.languages.edges){const old=languages[l.node.name]||{bytes:0,color:l.node.color||'#888888'};old.bytes+=l.size;languages[l.node.name]=old;}}
 cursor=page.pageInfo.hasNextPage?page.pageInfo.endCursor:null;
}while(cursor);
const out={username:u.login,commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,stars,repos,followers:u.followers.totalCount,total:c.contributionCalendar.totalContributions,weeks:c.contributionCalendar.weeks,languages};
await mkdir(new URL('data/',root),{recursive:true});
await writeFile(new URL('data/github.tmp',root),JSON.stringify(out,null,2));
await rename(new URL('data/github.tmp',root),new URL('data/github.json',root));
console.log('Fetched GitHub stats for '+u.login);
